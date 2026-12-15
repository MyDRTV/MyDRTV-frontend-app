export type LoginCredentials = {
  email: string;
  password: string;
};

// Body til POST /auth/signup (SignUpDto i backend).
export type SignupInput = {
  username: string;
  email: string;
  password: string;
};

export type LoginResponse = {
  access_token: string;
  user_pk: string;
  user_role: string;
};

export type User = {
  user_pk: string;
  user_name: string;
  user_email: string;
};

export type UpdateUser = {
  user_name?: string;
  user_email?: string;
  password?: string;
};
