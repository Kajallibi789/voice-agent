import { google } from "googleapis";

export async function POST(req) {
  const data = await req.json();

  console.log("📊 FINAL PATIENT DATA:", data);

  try {
    // 🔐 Authenticate with Google
    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: process.env.GOOGLE_CLIENT_EMAIL,
        private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, "\n"),
      },
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });

    const sheets = google.sheets({ version: "v4", auth });

    // 📝 Add row to sheet
    await sheets.spreadsheets.values.append({
      spreadsheetId: process.env.GOOGLE_SHEET_ID,
      range: "Sheet1!A:N", // change later for 14 fields
      valueInputOption: "USER_ENTERED",
      requestBody: {
       values: [[
  data.feeling,
  data.weight,
  data.height,
  data.weight_loss,
  data.side_effects,
  data.satisfaction,
  data.goal_weight,
  data.dosage_requests,
  data.new_medications,
  data.new_conditions,
  data.allergies,
  data.surgeries,
  data.doctor_questions,
  data.address_changed,
]],
      },
    });

    return Response.json({ success: true });
  } catch (err) {
    console.error("❌ Google Sheets Error:", err);
    return Response.json({ error: "Failed" }, { status: 500 });
  }
}