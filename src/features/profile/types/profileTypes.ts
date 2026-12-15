export type Profile = {
  user_pk: string;
  user_name: string;
  user_email: string;
  user_role: string;
};

// Body til PATCH /users/:id. Backend forventer "name" og "email".
export type UpdateProfileInput = {
  name?: string;
  email?: string;
};
