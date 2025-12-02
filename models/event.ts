export interface Event {
  id: string;
  title: string;
  description: string;
  date: string; // ISO string
  time: string;
  location: string;
  imageUrl: string;
  userId: string;
  createdAt: number;
}

export interface User {
  uid: string;
  email: string | null;
}
