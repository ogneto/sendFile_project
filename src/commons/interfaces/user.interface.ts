export interface findAllUsersInterface {
  user_id: string;
  username: string;
  createdAt: string;
}

export interface createUserInterface {
  message: string;
  userEmail: string;
}

export interface findOneUserInterface {
  username: string;
  user_id: string;
}

export interface updateUserInterface {
  message: string;
  user_id: string;
  updatedAt: string;
}

export interface removeUserInterface {
  message: string;
  deletedAt: string;
}

export interface uploadFileInterface {
  message: string;
  fileName: string;
  fileSize: number;
}
