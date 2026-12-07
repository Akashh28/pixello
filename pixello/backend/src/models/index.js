
// Import all models
import { User } from './User.js';
import { CustomerProfile } from './CustomerProfile.js';
import { ProfessionalProfile } from './ProfessionalProfile.js';
import { BusinessProfile } from './BusinessProfile.js';
import { BusinessProject } from './BusinessProject.js';
import { Category } from './Category.js';
import { Service } from './Service.js';
import { Portfolio } from './Portfolio.js';
import { Availability } from './Availability.js';
import { Booking } from './Booking.js';
import { Payment } from './Payment.js';
import { Review } from './Review.js';
import { Conversation } from './Conversation.js';
import { Message } from './Message.js';
import { Notification } from './Notification.js';
import { ProfessionalVerification } from './ProfessionalVerification.js';
import { Favourite } from './Favourite.js';
import { Report } from './Report.js';

// Export all models
export {
  User,
  CustomerProfile,
  ProfessionalProfile,
  BusinessProfile,
  BusinessProject,
  Category,
  Service,
  Portfolio,
  Availability,
  Booking,
  Payment,
  Review,
  Conversation,
  Message,
  Notification,
  ProfessionalVerification,
  Favourite,
  Report
};

// Convenient aliases for controller compatibility
export const Users = User;
export const CustomerProfiles = CustomerProfile;
export const ProfessionalProfiles = ProfessionalProfile;
export const BusinessProfiles = BusinessProfile;
export const BusinessProjects = BusinessProject;
export const Categories = Category;
export const Services = Service;
export const Portfolios = Portfolio;
export const Bookings = Booking;
export const Payments = Payment;
export const Reviews = Review;
export const Conversations = Conversation;
export const Messages = Message;
export const Notifications = Notification;
export const ProfessionalVerifications = ProfessionalVerification;
export const Favorites = Favourite;
export const Reports = Report;
