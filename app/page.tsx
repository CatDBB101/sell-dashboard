"use client";

import { useState } from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import {
  findBaseFolderId,
  searchFileInFolder,
  DriveFile,
} from "@/libs/google-drive";

export default function Home() {
  const { data: session } = useSession();
  const [query, setQuery] = useState("");
  const [files, setFiles] = useState<DriveFile[] | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!session?.accessToken) return;
    setLoading(true);
    try {
      // ค้นหา "test.md" ที่อยู่ในโฟลเดอร์ "test" เท่านั้น
      const results = await searchFileInFolder(session.accessToken);
      setFiles(results);
    } catch (error) {
      console.error(error);
      alert("ค้นหาไฟล์ไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h1>NextAuth.js with App Router</h1>

      {!session ? (
        <>
          <p>You are not signed in</p>
          <button onClick={() => signIn("google")}>Sign In with Google</button>
        </>
      ) : (
        <>
          <p>Welcome, {session.user?.name}!</p>
          <p>Email: {session.user?.email}</p>
          <button onClick={() => signOut()}>Sign Out</button>

          <hr style={{ margin: "30px auto", maxWidth: "400px" }} />

          {/* ส่วนค้นหาไฟล์ */}
          <div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ชื่อไฟล์ (เว้นว่างเพื่อดูทั้งหมด)"
              style={{ padding: "8px", marginRight: "8px" }}
            />
            <button
              onClick={handleSearch}
              disabled={loading}
              style={{ padding: "8px 16px" }}
            >
              {loading ? "กำลังค้นหา..." : "หาไฟล์"}
            </button>
          </div>

          {/* แสดงรายการไฟล์ที่เจอ */}
          <ul style={{ listStyle: "none", padding: 0, marginTop: "20px" }}>
            {(files || []).map((data, index) => (
              <div key={index}>{JSON.stringify(data) + "\n"}</div>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
