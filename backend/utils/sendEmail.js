import nodemailer from 'nodemailer'

const sendEmail = async ({ to, subject, text, html }) => {
  // If email is not configured yet, print it in the terminal instead.
  // This lets you test verification and reset links without any email setup.
  if (!process.env.EMAIL_HOST) {
    console.log('\n========== EMAIL (not sent, EMAIL_HOST is empty) ==========')
    console.log(`To: ${to}`)
    console.log(`Subject: ${subject}`)
    console.log(text)
    console.log('===========================================================\n')
    return
  }

  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: Number(process.env.EMAIL_PORT) === 465,
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  })

  await transporter.sendMail({
    from: `"JobSetu" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    text,
    html,
  })
}

export default sendEmail