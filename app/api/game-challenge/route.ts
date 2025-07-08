import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { getGameChallengesCollection } from "@/lib/database/collections";
import { randomBytes } from "crypto";

export async function POST(request: NextRequest) {
  // const session = await getServerSession();
  // if (!session?.user?.email) {
  //   return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  // }

  // const { songId } = await request.json();
  // if (!songId) {
  //   return NextResponse.json(
  //     { error: "songId is required" },
  //     { status: 400 }
  //   );
  // }

  // const token = randomBytes(32).toString("hex");
  // const expires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  // const challenges = await getGameChallengesCollection();
  // await challenges.insertOne({
  //   token,
  //   userId: session.user.email,
  //   songId,
  //   expires,
  //   used: false,
  //   createdAt: new Date(),
  // });

  // return NextResponse.json({ challengeToken: token });
  return NextResponse.json({ challengeToken: "test" });
}
