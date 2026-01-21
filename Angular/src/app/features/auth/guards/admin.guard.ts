import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AdminGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  // Check if the user has 'Admin' role
  canActivate(): boolean {
    const user = this.authService.currentUserValue;
    if (user && user.roles.includes('Admin')) {
      return true;
    }
    // If not an admin, redirect to login
    this.router.navigate(['/login']);
    return false;
  }
}
