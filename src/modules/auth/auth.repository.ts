import pool from "../../config/db";
import { ICreateUser, IUser } from "../../types";





type SafeUser = Omit<IUser, "password">;


const findUserByEmail = async (
  email: string
): Promise<IUser | undefined> => {
  const result = await pool.query<IUser>(
    `SELECT * FROM users WHERE email = $1`,
    [email]
  );

  return result.rows[0];
};


const createUser = async (
  userData: ICreateUser
): Promise<SafeUser> => {
  const { name, email, password, role } = userData;

  const result = await pool.query<SafeUser>(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, password, role ?? "attendee"]
  );

  return result.rows[0];
};

export const authRepository = {
  findUserByEmail,
  createUser,
};
