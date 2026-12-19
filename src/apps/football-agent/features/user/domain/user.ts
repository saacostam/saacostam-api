export interface User {
	id: string;
	username: string;
}

export interface UserWithPasswordHash extends User {
	passwordHash: string;
}
