<?php

namespace App\Http\Controllers\Api\V1\PublicApi;

use App\Http\Controllers\Controller;
use App\Models\OnlineMediationApplication;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class StoreOnlineMediationApplicationController extends Controller
{
    private const PARTY_FIELDS = [
        'type', 'name', 'person', 'country', 'parent',
        'phone', 'email', 'address', 'firm', 'counsel',
    ];

    private const ANSWER_FIELDS = [
        'kind', 'loantype', 'branch', 'want', 'nature', 'cur', 'amount', 'more',
        'proc', 'caseno', 'nextdate', 'nextwhat',
        'agree', 'share', 'mediator', 'medname', 'manner', 'hybrid',
        'language', 'langother', 'days', 'date1', 'dates', 'time', 'other',
        'd1', 'd2', 'd3', 'sign',
    ];

    public function __invoke(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'language' => ['required', 'string', Rule::in(['en', 'bn'])],
            'submittedAt' => ['nullable', 'date'],
            'answers' => ['required', 'array', 'min:1', 'max:100'],
            'summary' => ['nullable', 'string', 'max:15000'],
            'website' => ['nullable', 'string', 'max:255'],
        ]);

        $reference = 'MED-'.now()->format('Y').'-'.Str::upper(Str::random(8));

        // Quietly discard bot submissions caught by the hidden honeypot field.
        if (filled($validated['website'] ?? null)) {
            return response()->json([
                'message' => 'Your mediation request has been received for initial review.',
                'data' => ['reference' => $reference, 'status' => 'received'],
            ], 201);
        }

        $answers = $this->cleanAnswers($validated['answers']);
        $rules = [
            'p0_type' => ['required', 'string', Rule::in(['person', 'business', 'bank', 'government', 'other'])],
            'p0_name' => ['required', 'string', 'min:2', 'max:190'],
            'p0_phone' => ['required', 'string', 'min:7', 'max:40', 'regex:/^[0-9০-৯+().\\s-]+$/u'],
            'p0_email' => ['nullable', 'email:rfc', 'max:190'],
            'kind' => ['required', 'string', Rule::in(['bizbank', 'personbank', 'b2b', 'p2p', 'b2g', 'other'])],
            'nature' => ['required', 'string', 'max:3000'],
            'amount' => ['nullable', 'string', 'max:120'],
            'loantype' => ['nullable', 'string', Rule::in(['term', 'working', 'trade', 'workorder', 'home', 'personal', 'other'])],
            'cur' => ['nullable', 'string', Rule::in(['BDT', 'USD', 'other'])],
            'proc' => ['required', 'array', 'min:1', 'max:11'],
            'agree' => ['required', 'string', Rule::in(['yes', 'self', 'llca'])],
            'mediator' => ['required', 'string', Rule::in(['agreed', 'open', 'appoint'])],
            'manner' => ['required', 'string', Rule::in(['person', 'online', 'hybrid'])],
            'language' => ['required', 'string', Rule::in(['bn', 'en', 'both', 'other'])],
            'd1' => ['required', 'accepted'],
            'd2' => ['required', 'accepted'],
            'd3' => ['required', 'accepted'],
            'sign' => ['required', 'string', 'min:2', 'max:190'],
        ];

        $partyCount = 0;
        for ($index = 0; $index < 6; $index++) {
            $typeKey = 'p'.$index.'_type';
            $nameKey = 'p'.$index.'_name';

            if (! isset($answers[$typeKey]) || $answers[$typeKey] === '') {
                continue;
            }

            $partyCount++;
            $rules[$typeKey] = ['required', 'string', Rule::in(['person', 'business', 'bank', 'government', 'other'])];
            $rules[$nameKey] = ['required', 'string', 'min:2', 'max:190'];
            $rules['p'.$index.'_email'] = ['nullable', 'email:rfc', 'max:190'];
            $rules['p'.$index.'_phone'] = ['nullable', 'string', 'max:40', 'regex:/^[0-9০-৯+().\\s-]+$/u'];
        }

        $rules['want'] = ['nullable', 'array', 'max:4'];
        $rules['proc.*'] = ['required', 'string', Rule::in([
            'none', 'notice', 'artha', 'exec', 'auction', 'cheque',
            'appeal', 'court', 'abroad', 'arb', 'arbabroad',
        ])];
        $rules['want.*'] = ['sometimes', 'string', Rule::in(['resched', 'exit', 'interest', 'security'])];

        Validator::make($answers, $rules)->validate();

        for ($index = 0; $index < $partyCount; $index++) {
            $phone = $answers['p'.$index.'_phone'] ?? null;

            if (filled($phone) && preg_match_all('/[0-9০-৯]/u', $phone) < 7) {
                throw ValidationException::withMessages([
                    'answers.p'.$index.'_phone' => ['Enter a phone number with at least 7 digits.'],
                ]);
            }
        }

        if ($partyCount < 2 || $partyCount > 6) {
            throw ValidationException::withMessages([
                'answers' => ['Please provide details for at least two and no more than six parties.'],
            ]);
        }

        // A malicious request must not skip party B and submit party C as the counterparty.
        for ($index = 0; $index < $partyCount; $index++) {
            if (blank($answers['p'.$index.'_type'] ?? null) || blank($answers['p'.$index.'_name'] ?? null)) {
                throw ValidationException::withMessages([
                    'answers.p'.$index.'_name' => ['Complete each party in order, starting with Party A.'],
                ]);
            }
        }

        if (($answers['agree'] ?? null) === 'llca' && ! filter_var($answers['share'] ?? false, FILTER_VALIDATE_BOOLEAN)) {
            throw ValidationException::withMessages([
                'answers.share' => ['Consent is required before LLCA can contact the other parties.'],
            ]);
        }

        if (($answers['mediator'] ?? null) === 'agreed' && blank($answers['medname'] ?? null)) {
            throw ValidationException::withMessages([
                'answers.medname' => ['Please provide the agreed mediator name(s).'],
            ]);
        }

        if (($answers['language'] ?? null) === 'other' && blank($answers['langother'] ?? null)) {
            throw ValidationException::withMessages([
                'answers.langother' => ['Please state the mediation language.'],
            ]);
        }

        if (($answers['agree'] ?? null) === 'llca') {
            for ($index = 1; $index < $partyCount; $index++) {
                if (blank($answers['p'.$index.'_phone'] ?? null) && blank($answers['p'.$index.'_email'] ?? null)) {
                    throw ValidationException::withMessages([
                        'answers.p'.$index.'_phone' => ['Provide a phone number or email address for each party LLCA is asked to contact.'],
                    ]);
                }
            }
        }

        $applicantType = match ($answers['p0_type']) {
            'person' => 'borrower',
            'bank' => 'bank',
            default => 'other',
        };

        $partyNames = [];
        for ($index = 0; $index < $partyCount; $index++) {
            $partyNames[] = $answers['p'.$index.'_name'];
        }

        $record = OnlineMediationApplication::query()->create([
            'reference' => $reference,
            'applicant_type' => $applicantType,
            'applicant_name' => $answers['p0_name'],
            'organisation' => in_array($answers['p0_type'], ['business', 'bank', 'government', 'other'], true)
                ? $answers['p0_name']
                : null,
            'email' => $answers['p0_email'] ?? null,
            'phone' => $answers['p0_phone'] ?? null,
            'counterparty_name' => $partyNames[1] ?? null,
            'dispute_category' => $answers['kind'],
            'claim_amount_band' => $answers['amount'] ?? null,
            'summary' => $answers['nature'],
            'party_count' => $partyCount,
            'language' => $validated['language'],
            'application_data' => [
                'language' => $validated['language'],
                'submittedAt' => $validated['submittedAt'] ?? null,
                'summary' => $validated['summary'] ?? null,
                'answers' => $answers,
            ],
            'status' => 'received',
        ]);

        return response()->json([
            'message' => 'Your mediation request has been received for initial review. This is not commencement of mediation.',
            'data' => [
                'reference' => $record->reference,
                'status' => $record->status,
            ],
        ], 201);
    }

    /**
     * Keep only the form's known answer keys and simple scalar/checkbox values.
     *
     * @param  array<string, mixed>  $input
     * @return array<string, string|bool|list<string>>
     */
    private function cleanAnswers(array $input): array
    {
        $clean = [];

        foreach ($input as $key => $value) {
            // Laravel's ConvertEmptyStringsToNull middleware also normalises nested JSON values.
            if ($value === null) {
                continue;
            }

            $allowedPartyField = preg_match('/^p[0-5]_('.implode('|', self::PARTY_FIELDS).')$/', (string) $key) === 1;
            if (! $allowedPartyField && ! in_array($key, self::ANSWER_FIELDS, true)) {
                continue;
            }

            if (is_array($value)) {
                if (count($value) > 20) {
                    throw ValidationException::withMessages(['answers.'.$key => ['Too many selected options.']]);
                }

                $items = [];
                foreach ($value as $item) {
                    if (! is_string($item) || mb_strlen($item) > 100) {
                        throw ValidationException::withMessages(['answers.'.$key => ['Invalid selected option.']]);
                    }
                    $items[] = trim($item);
                }
                $clean[$key] = array_values($items);
                continue;
            }

            if (is_bool($value)) {
                $clean[$key] = $value;
                continue;
            }

            if (! is_string($value) && ! is_numeric($value)) {
                throw ValidationException::withMessages(['answers.'.$key => ['Invalid answer format.']]);
            }

            $string = trim((string) $value);
            if (mb_strlen($string) > 3000) {
                throw ValidationException::withMessages(['answers.'.$key => ['This answer is too long.']]);
            }
            $clean[$key] = $string;
        }

        return $clean;
    }
}
