const User = require("../models/user");

const bcrypt = require("bcryptjs");

const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                message: "User already exist"
            })
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({
            name,
            email,
            password: hashedPassword,
            role: "user" //defualt
        })

        await user.save();

        res.status(201).json({
            message: "User registerd succeessfully"
        })
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({
                message: "Invalid email or password"
            })
        }


        const ismatch = await bcrypt.compare(password, user.password);
        if (!ismatch) {
            return res.status(400).json({
                message: "Invalid email or password"
            })
        }

        const token = jwt.sign(
            { id: user._id ,role: user.role, name: user.name },
            process.env.JWT_SECRET || "secretkey",   
            { expiresIn: "1d" }
        );


        res.json({
            message: "login successfully",
            token: token
        })
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}

const logout = async (req, res) => {
    try {
        res.status(200).json({ message: "Logged out successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ message: "No user found with this email" });
        }

        // Generate a reset token
        const resetToken = crypto.randomBytes(32).toString('hex');
        const tokenHash = await bcrypt.hash(resetToken, 10);

        user.resetPasswordToken = tokenHash;
        user.resetPasswordExpires = Date.now() + 3600000; // 1 hour expiration
        await user.save();

        // Create reset URL
        const resetUrl = `${process.env.FRONTEND_URL || "http://localhost:3000"}/reset-password/${resetToken}?email=${email}`;
        let emailSent = false;
        let previewUrl = null;

        // 1. Try sending using real credentials if they exist
        const emailUser = process.env.EMAIL_USER;
        const emailPass = process.env.EMAIL_PASS;

        if (emailUser && emailPass && emailUser !== 'dummy@gmail.com' && emailPass !== 'dummy_password') {
            try {
                const transporter = nodemailer.createTransport({
                    service: 'gmail',
                    auth: {
                        user: emailUser,
                        pass: emailPass
                    }
                });

                const mailOptions = {
                    from: emailUser,
                    to: user.email,
                    subject: 'Password Reset Request - Security Alert',
                    html: `
                        <div style="font-family: 'Outfit', sans-serif; max-width: 550px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
                            <h2 style="color: #0f172a; margin-top: 0;">Password Reset Request</h2>
                            <p style="color: #334155; font-size: 1rem; line-height: 1.6;">We received a request to reset the password associated with your FoodExpress account (<strong>${user.email}</strong>).</p>
                            <p style="color: #334155; font-size: 1rem; line-height: 1.6;">To reset your password, click the button below. This link is only valid for <strong>1 hour</strong>:</p>
                            <div style="margin: 24px 0;">
                                <a href="${resetUrl}" style="background-color: #f97316; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: bold; font-size: 1rem; box-shadow: 0 4px 6px -1px rgba(249, 115, 22, 0.2);">Reset Password</a>
                            </div>
                            <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
                            <div style="background-color: #fffbeb; border-left: 4px solid #f59e0b; padding: 12px 16px; border-radius: 4px;">
                                <p style="color: #78350f; font-size: 0.875rem; margin: 0; font-weight: 600;">⚠️ Security Notice</p>
                                <p style="color: #78350f; font-size: 0.85rem; margin: 4px 0 0 0; line-height: 1.5;">
                                    If you did not request this password reset, someone else may be trying to access your account. 
                                    Your account is still secure because only access to this email allows changing the password. 
                                    However, we recommend logging in and changing your password if you suspect your account is at risk.
                                </p>
                            </div>
                        </div>
                    `
                };

                await transporter.sendMail(mailOptions);
                emailSent = true;
                console.log("Real reset email sent successfully to:", user.email);
            } catch (err) {
                console.log("Failed to send real email using credentials: ", err.message);
            }
        }

        // 2. If real credentials failed or were not provided, use Ethereal Sandbox fallback
        if (!emailSent) {
            try {
                // Generate a test SMTP service account from ethereal.email
                const testAccount = await nodemailer.createTestAccount();
                
                const testTransporter = nodemailer.createTransport({
                    host: 'smtp.ethereal.email',
                    port: 587,
                    secure: false, // true for 465, false for other ports
                    auth: {
                        user: testAccount.user,
                        pass: testAccount.pass
                    }
                });

                const mailOptions = {
                    from: '"FoodExpress Support" <support@foodexpress.com>',
                    to: user.email,
                    subject: 'Password Reset Request (Ethereal Sandbox) - Security Alert',
                    html: `
                        <div style="font-family: 'Outfit', sans-serif; max-width: 550px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
                            <h2 style="color: #0f172a; margin-top: 0;">Password Reset Request (Ethereal Sandbox)</h2>
                            <p style="color: #334155; font-size: 1rem; line-height: 1.6;">We received a request to reset the password associated with your FoodExpress account (<strong>${user.email}</strong>).</p>
                            <p style="color: #334155; font-size: 1rem; line-height: 1.6;">To reset your password, click the button below. This link is only valid for <strong>1 hour</strong>:</p>
                            <div style="margin: 24px 0;">
                                <a href="${resetUrl}" style="background-color: #f97316; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: bold; font-size: 1rem; box-shadow: 0 4px 6px -1px rgba(249, 115, 22, 0.2);">Reset Password</a>
                            </div>
                            <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
                            <div style="background-color: #fffbeb; border-left: 4px solid #f59e0b; padding: 12px 16px; border-radius: 4px;">
                                <p style="color: #78350f; font-size: 0.875rem; margin: 0; font-weight: 600;">⚠️ Security Notice</p>
                                <p style="color: #78350f; font-size: 0.85rem; margin: 4px 0 0 0; line-height: 1.5;">
                                    If you did not request this password reset, someone else may be trying to access your account. 
                                    Your account is still secure because only access to this email allows changing the password. 
                                    However, we recommend logging in and changing your password if you suspect your account is at risk.
                                </p>
                            </div>
                        </div>
                    `
                };

                const info = await testTransporter.sendMail(mailOptions);
                emailSent = true;
                previewUrl = nodemailer.getTestMessageUrl(info);
                console.log("Ethereal email sent! Preview URL:", previewUrl);
            } catch (err) {
                console.log("Ethereal sandbox fallback failed: ", err.message);
            }
        }

        console.log("Reset URL for testing: ", resetUrl);

        res.status(200).json({ 
            message: emailSent 
                ? "Password reset link sent to your email (check inbox/sandbox)" 
                : "Password reset token generated (email delivery skipped in dev)", 
            emailSent,
            previewUrl,
            resetUrlForDev: resetUrl // Included so frontend can show a direct button in development
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

const resetPassword = async (req, res) => {
    try {
        const { email, token, newPassword } = req.body;

        const user = await User.findOne({ 
            email,
            resetPasswordExpires: { $gt: Date.now() } 
        });

        if (!user) {
            return res.status(400).json({ message: "Invalid or expired reset token" });
        }

        const isMatch = await bcrypt.compare(token, user.resetPasswordToken);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid or expired reset token" });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;

        await user.save();

        res.status(200).json({ message: "Password has been reset successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

const updateProfile = async (req, res) => {
    try {
        const { name, email, currentPassword, newPassword } = req.body;
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (email && email !== user.email) {
            const existingUser = await User.findOne({ email });
            if (existingUser) {
                return res.status(400).json({ message: "Email is already in use" });
            }
            user.email = email;
        }

        if (name) {
            user.name = name;
        }

        if (newPassword) {
            if (!currentPassword) {
                return res.status(400).json({ message: "Current password is required to set a new password" });
            }
            const isMatch = await bcrypt.compare(currentPassword, user.password);
            if (!isMatch) {
                return res.status(400).json({ message: "Incorrect current password" });
            }
            user.password = await bcrypt.hash(newPassword, 10);
        }

        await user.save();

        const token = jwt.sign(
            { id: user._id, role: user.role, name: user.name },
            process.env.JWT_SECRET || "secretkey",
            { expiresIn: "1d" }
        );

        res.status(200).json({
            message: "Profile updated successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            },
            token: token
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

module.exports = {
    signup,
    login,
    logout,
    forgotPassword,
    resetPassword,
    getProfile,
    updateProfile
}