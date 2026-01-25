export const verifyReq = async (token: string, email: string) => {
  const res = await fetch("/api/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, token }),
    credentials: "include",
  });
  try {
    const data = await res.json();
    console.log("verifyRes:", data);
    return data
  } catch {
    
  }
};

export const resendReq = async (email:string) => {
  const res = await fetch("/api/resend", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
    credentials: "include",
  });
  try {
    const data = await res.json();
    console.log("verifyRes:", data);
  } finally {
    return res.status;
  }
}