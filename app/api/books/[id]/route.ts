import { NextResponse } from "next/server";
import { query } from "../../../../lib/db";
import type { Book } from "../route";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// 2. GET ข้อมูลเฉพาะเรคอร์ดที่ระบุ id
export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const bookId = Number(id);

    if (!Number.isInteger(bookId) || bookId <= 0) {
      return NextResponse.json({ message: "id ไม่ถูกต้อง" }, { status: 400 });
    }

    const rows = await query<Book[]>({
      query: "SELECT id, title, author, price, stock FROM books WHERE id = ?",
      values: [bookId],
    });

    if (rows.length === 0) {
      return NextResponse.json(
        { message: "ไม่พบข้อมูลที่ต้องการ" },
        { status: 404 }
      );
    }

    return NextResponse.json(rows[0], { status: 200 });
  } catch (error) {
    console.error("GET /api/books/[id] error:", error);
    return NextResponse.json(
      { message: "ไม่สามารถดึงข้อมูลได้" },
      { status: 500 }
    );
  }
}

// 4. PUT เพื่อแก้ไขข้อมูล
export async function PUT(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const bookId = Number(id);

    if (!Number.isInteger(bookId) || bookId <= 0) {
      return NextResponse.json({ message: "id ไม่ถูกต้อง" }, { status: 400 });
    }

    const body = await request.json();
    const { title, author, price, stock } = body;

    if (!title || !author || price === undefined || stock === undefined) {
      return NextResponse.json(
        { message: "กรุณาระบุข้อมูลให้ครบถ้วนสำหรับแก้ไข" },
        { status: 400 }
      );
    }

    const result = await query<{ affectedRows: number }>({
      query:
        "UPDATE books SET title = ?, author = ?, price = ?, stock = ? WHERE id = ?",
      values: [title, author, Number(price), Number(stock), bookId],
    });

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { message: "ไม่พบข้อมูลที่ต้องการแก้ไข" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        message: "แก้ไขข้อมูลสำเร็จ",
        data: {
          id: bookId,
          title,
          author,
          price: Number(price),
          stock: Number(stock),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("PUT /api/books/[id] error:", error);
    return NextResponse.json(
      { message: "ไม่สามารถแก้ไขข้อมูลได้" },
      { status: 500 }
    );
  }
}

// 5. DELETE เพื่อลบข้อมูล
export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const bookId = Number(id);

    if (!Number.isInteger(bookId) || bookId <= 0) {
      return NextResponse.json({ message: "id ไม่ถูกต้อง" }, { status: 400 });
    }

    const result = await query<{ affectedRows: number }>({
      query: "DELETE FROM books WHERE id = ?",
      values: [bookId],
    });

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { message: "ไม่พบข้อมูลที่ต้องการลบ" },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "ลบข้อมูลสำเร็จ" }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/books/[id] error:", error);
    return NextResponse.json(
      { message: "ไม่สามารถลบข้อมูลได้" },
      { status: 500 }
    );
  }
}