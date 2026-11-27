import mysql, {
  type RowDataPacket,
  type ResultSetHeader,
} from "mysql2/promise";

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "test_db",
  waitForConnections: true,
  connectionLimit: 10,
});

type ExecuteValues = Parameters<typeof pool.execute>[1];

type QueryParams = {
  query: string;
  values?: ExecuteValues;
};

export async function query<T = RowDataPacket[] | ResultSetHeader>({
  query: sql,
  values,
}: QueryParams): Promise<T> {
  const [rows] = await pool.execute(sql, values);
  return rows as T;
}