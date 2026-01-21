import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HotelService } from '../services/hotel.service';
import { AddHotel } from '../models/add-hotel.model';

@Component({
  selector: 'app-add-hotel',
  templateUrl: './add-hotel.component.html',
  styleUrls: ['./add-hotel.component.css']
})
export class AddHotelComponent {
  hotelForm: FormGroup; // Form group to hold hotel form controls
  imageFile: File | null = null;
  imageUrl: string = '';

  // Constructor to inject dependencies and initialize the form
  constructor(private fb: FormBuilder, private hotelService: HotelService, private router: Router) {
    // Initializing the hotel form with validation rules
    this.hotelForm = this.fb.group({
      name: ['', Validators.required],
      location: ['', Validators.required],
      roomsAvailable: [0, Validators.required],
      rating: [0, Validators.required],
      pricePerNight: [0, Validators.required]
    });
  }
  // Method called when a file is selected from the input
  onFileSelected(event: any) {
    this.imageFile = event.target.files[0]; // Store the selected file
  }

  onSubmit() {
    if (this.hotelForm.valid) {
      const newHotel: AddHotel = this.hotelForm.value; // Extract form values into a hotel object

      // Call the addHotel method from HotelService and subscribe to the response
      this.hotelService.addHotel(newHotel).subscribe(hotel => {
        if (this.imageFile) {   // If an image file was selected, upload it
          const formData = new FormData();
          formData.append('file', this.imageFile);
          formData.append('hotelID', hotel.hotelID);
          formData.append('title', 'Hotel Image');

          // Call the uploadHotelImage method and navigate to hotel list on success
          this.hotelService.uploadHotelImage(formData).subscribe(() => {
            this.router.navigate(['/hotels']);
          });
        } 
        // If no image was selected, just redirect to hotel listing
        else {
          this.router.navigate(['/hotels']);
        }
      });
    }
   
  }
}
