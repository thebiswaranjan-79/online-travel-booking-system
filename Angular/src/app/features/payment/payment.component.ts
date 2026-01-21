import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CartService } from '../cart/services/cart.service';
import { CartItem } from '../cart/models/cart-item.model';

@Component({
  selector: 'app-payment',
  templateUrl: './payment.component.html',
  styleUrls: ['./payment.component.css']
})
export class PaymentComponent implements OnInit {
  cartItems: CartItem[] = [];
  totalAmount: number = 0;
  paidAmount: number = 0;
  paymentType: string = '';
  transactionId: string = '';
  isPaymentSuccessful: boolean = false;
  
  constructor(private cartService: CartService, private router: Router) {}

  // ngOnInit(): void {
  //   this.cartService.cart$.subscribe(items => {
  //     this.cartItems = items;
  //     this.totalAmount = this.getTotalPrice();
  //   });
  // }

  // Lifecycle hook that runs when the component is initialized
  ngOnInit(): void {
  const nav = this.router.getCurrentNavigation(); //// Get navigation state (cart items passed from previous page)
  const state = nav?.extras?.state as { cartItems: CartItem[] }; 

  // Use cart items from state if available, otherwise fetch from service
  if (state?.cartItems) { 
    this.cartItems = state.cartItems;
    this.totalAmount = this.getTotalPrice();
  } else {
    this.cartItems = this.cartService.getCartItems(); 
    this.totalAmount = this.getTotalPrice();
  }
}


  getTotalPrice(): number {
    return this.cartItems.reduce((total, item) => total + (item.unitPrice * item.quantity), 0);
  }
  // Handles payment submission
  onPaymentSubmit(): void {
    if (this.paymentType) { // Ensure a payment type is selected
      const userId = this.cartService.getUserId();
      if (userId) {
      // Call makePayment from CartService and handle the response
      this.cartService.makePayment(userId, this.totalAmount, this.paymentType, 1).subscribe(
          (paymentResponse: any) => {
            this.transactionId = paymentResponse.transactionId; // Store transaction ID from response
            this.paidAmount = paymentResponse.amount; // Store paid amount from response

            //Call completeOrder API to finalize the order
            this.cartService.completeOrder(userId, paymentResponse.id).subscribe(
              (orderResponse: any) => {
                this.isPaymentSuccessful = true;
                //Refresh cart after successful payment
                this.cartService.refreshCart();
              },
              (error) => {
                console.error('Error completing order:', error);
                alert('Payment successful but order completion failed. Please contact support.');
              }
            );
          },
          (error) => {
            console.error('Error processing payment:', error);
            alert('Payment failed. Please try again.');
          }
        );
      } else {
        alert('User not logged in.');
      }
    } else {
      alert('Please select a payment type.');
    }
  }

  goBackToCart(): void {
    this.router.navigate(['/cart']);
  }

  goToHome(): void {
    this.router.navigate(['/']);
  }
}
