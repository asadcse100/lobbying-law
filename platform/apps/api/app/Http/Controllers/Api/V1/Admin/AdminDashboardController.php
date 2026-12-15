<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\AdrRequest;
use App\Models\Enquiry;
use App\Models\FeeQuoteRequest;
use Illuminate\Http\JsonResponse;

class AdminDashboardController extends Controller
{
    public function __invoke(): JsonResponse
    {
        return response()->json([
            'data' => [
                'counts' => [
                    'new_enquiries' => Enquiry::where('status', 'new')->count(),
                    'new_fee_quotes' => FeeQuoteRequest::where('status', 'new')->count(),
                    'new_adr_requests' => AdrRequest::where('status', 'received')->count(),
                    'adr_in_screening' => AdrRequest::where('status', 'screening')->count(),
                    'awaiting_mutual_consent' => AdrRequest::where('status', 'awaiting_mutual_consent')->count(),
                ],
                'recent_adr_requests' => AdrRequest::query()
                    ->latest()
                    ->limit(8)
                    ->get([
                        'reference', 'applicant_type', 'organisation',
                        'dispute_category', 'status', 'created_at',
                    ]),
            ],
        ]);
    }
}
