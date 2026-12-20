/// <reference types="node" />
export default async (req: Request) => {
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { status: 405 }
    );
  }

  try {
    const customer = await req.json();

    const { name, email, phone, emailMarketing, whatsappMarketing } = customer;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof phone !== "string" ||
      !phone.trim()
    ) {
      return new Response(
        JSON.stringify({ error: "Please provide valid registration details." }),
        { status: 400 }
      );
    }

    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "Email service is not configured." }),
        { status: 500 }
      );
    }

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: "Hridvaé Naturals <onboarding@resend.dev>",
        to: ["hridvaenaturals1@gmail.com"],
        subject: "New Hridvaé Prakriti Assessment Registration",
        text: `
NEW CUSTOMER REGISTRATION

Name: ${name.trim()}
Email: ${email.trim()}
WhatsApp: ${phone.trim()}

Email marketing consent: ${emailMarketing === true ? "Yes" : "No"}
WhatsApp marketing consent: ${whatsappMarketing === true ? "Yes" : "No"}

Registration time: ${new Date().toISOString()}
        `
      })
    });

    if (!emailResponse.ok) {
      return new Response(
        JSON.stringify({ error: "Unable to send notification email." }),
        { status: 502 }
      );
    }

    return new Response(
      JSON.stringify({ success: true }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" }
      }
    );

  } catch {
    return new Response(
      JSON.stringify({ error: "Something went wrong." }),
      { status: 500 }
    );
  }
}