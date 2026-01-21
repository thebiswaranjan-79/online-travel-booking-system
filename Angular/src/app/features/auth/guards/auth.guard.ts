import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { AuthService } from '../../../services/auth.service';
import { jwtDecode } from 'jwt-decode';
import { NotificationService } from '../../../services/auth.NotificationService';

export const authGuard: CanActivateFn = (route, state) => {
  const cookieService = inject(CookieService);
  const authService = inject(AuthService);
  const router = inject(Router);
  const notificationService = inject(NotificationService);

  // Get token from cookies and user from AuthService
  const user = authService.currentUserValue;
  let token = cookieService.get('Authorization');

  // If token and user exist, validate token and check roles
  if (token && user) {
    token = token.replace('Bearer ', '');
    const decodedToken: any = jwtDecode(token); // Decode the JWT token

    const expirationDate = decodedToken.exp * 1000; // Convert expiration time to milliseconds
    const currentTime = new Date().getTime();

    // If token is expired, logout and redirect to login
    if (expirationDate < currentTime) { 
      authService.logout();
      return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
    } 
    // Check if user has required roles
    else {
      const roles = user.roles || [];
      if (roles.includes('Writer') || roles.includes('Admin') || roles.includes('Reader')) {
        return true;
      } else {
        notificationService.show('Unauthorized');
        return false;
      }
    }
  }
  // If no token or user, logout and redirect to login 
  else {
    authService.logout();
    return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
  }
};
