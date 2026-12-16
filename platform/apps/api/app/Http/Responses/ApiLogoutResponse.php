<?php

namespace App\Http\Responses;

use Symfony\Component\HttpFoundation\Response;
use Laravel\Fortify\Contracts\LogoutResponse;

class ApiLogoutResponse implements LogoutResponse
{
    public function toResponse($request): Response
    {
        return response()->noContent();
    }
}
