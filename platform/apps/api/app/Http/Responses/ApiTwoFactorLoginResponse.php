<?php

namespace App\Http\Responses;

use Symfony\Component\HttpFoundation\Response;
use Laravel\Fortify\Contracts\TwoFactorLoginResponse;

class ApiTwoFactorLoginResponse implements TwoFactorLoginResponse
{
    public function toResponse($request): Response
    {
        return response()->noContent();
    }
}
