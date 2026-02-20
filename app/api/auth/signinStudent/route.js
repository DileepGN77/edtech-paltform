import bcryptjs from "bcryptjs";
import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { email, password, name } = await req.json(); // Add 'name' or other fields if your form sends them

    // 1. Check if a user with this email already exists
    const existingUser = await prisma.student.findUnique({ where: { email } });
    
    if (existingUser) {
      return NextResponse.json(
        { message: "A student with this email already exists." },
        { status: 409 } // 409 Conflict is the standard status for duplicates
      );
    }

    // 2. Hash the password for security
    const salt = await bcryptjs.genSalt(10);
    const hashedPassword = await bcryptjs.hash(password, salt);

    // 3. Create the new student in the database
    const newStudent = await prisma.student.create({
      data: {
        email,
        password: hashedPassword,
        // name, // Uncomment this if your Prisma schema includes a 'name' field
      },
    });

    // 4. Remove the password from the object before sending it back
    const { password: _password, ...safeUser } = newStudent;

    // 5. Return a 201 Created status (This matches your frontend check!)
    return NextResponse.json(
      {
        message: "Student account created successfully!",
        user: safeUser,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Signup routing error:", error);
    
    return NextResponse.json(
      {
        message: "Something went wrong on the server while creating the account.",
        errormsg: error.message || "Unknown error", 
      },
      { status: 500 } 
    );
  }
}