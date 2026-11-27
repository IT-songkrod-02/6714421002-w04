import { NextResponse } from "next/server";
import { query } from "../../../lib/db";

export interface Book {
  id: number;
  title: string;
  author: string;
  price: number;
  stock: number;
}

// 1. GET ข้อมูลทั้งหมด
export async function GET() {
  try {
    const books = await query<Book[]>({
      query: "SELECT id, title, author, price, stock FROM books ORDER BY id DESC",
    });
    return NextResponse.json(books, { status: 200 });
  } catch (error) {
    console.error("GET /api/books error:", error);
    return NextResponse.json(
      { message: "ไม่สามารถดึงข้อมูลหนังสือได้" },
      { status: 500 }
    );
  }
}

// 3. POST เพื่อเพิ่มข้อมูล
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, author, price, stock } = body;

    if (!title || !author || price === undefined || stock === undefined) {
      return NextResponse.json(
        { message: "กรุณาระบุ title, author, price และ stock ให้ครบถ้วน" },
        { status: 400 }
      );
    }

    const result = await query<{ insertId: number }>({
      query:
        "INSERT INTO books (title, author, price, stock) VALUES (?, ?, ?, ?)",
      values: [title, author, Number(price), Number(stock)],
    });

    return NextResponse.json(
      {
        message: "เพิ่มข้อมูลสำเร็จ",
        id: result.insertId,
        data: {
          id: result.insertId,
          title,
          author,
          price: Number(price),
          stock: Number(stock),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/books error:", error);
    return NextResponse.json(
      { message: "ไม่สามารถเพิ่มข้อมูลหนังสือได้" },
      { status: 500 }
    );
  }
}