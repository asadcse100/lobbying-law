<?php
namespace App\Http\Middleware;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
class EnsurePermission {
 public function handle(Request $request,Closure $next,string $permission):Response {
  $user=$request->user();
  if(!$user||!$user->is_active) return response()->json(['message'=>'Unauthenticated.'],401);
  if(!$user->hasPermissionTo($permission)) return response()->json(['message'=>'You do not have permission to perform this action.','required_permission'=>$permission],403);
  return $next($request);
 }
}
