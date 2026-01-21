import React, { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "../../auth/firebase";
import { useAuth } from "../../auth/AuthProvider";
import { http } from "../../api/http";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Stepper from "../../components/ui/Stepper";

function RoleHeader({ role }) {
  const map = {
    customer: { title: "Customer Sign In", sub: "Book experiences and buy products." },
    provider: { title: "Provider Sign In", sub: "List packages and sell products." },
    practitioner: { title: "Practitioner Sign In", sub: "Share expertise and support the community." },
    admin: { title: "Admin Sign In", sub: "Manage approvals and platform content." }
  };
  return map[role] || map.customer;
}

export default function LoginPage() {
  const { role: roleParam } = useParams();
  const role = useMemo(() => {
    const r = String(roleParam || "customer").toLowerCase();
    return ["customer", "provider", "practitioner", "admin"].includes(r) ? r : "customer";
  }, [roleParam]);

  const nav = useNavigate();
  const { refresh } = useAuth();
  const [mode, setMode] = useState("signin"); // signin|signup
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);

  // Provider wizard
  const [wizardOpen, setWizardOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [providerBusiness, setProviderBusiness] = useState({ businessName: "", description: "", city: "", country: "" });
  const [practitionerInfo, setPractitionerInfo] = useState({ bio: "", tags: "", languages: "" });

  async function handlePostLogin() {
    await refresh();
    const res = await http.get("/registrations/me");
    const u = res.data.user;
    if (!u) {
      // New user: handle registration by role
      if (role === "customer") {
        await http.post("/registrations/customer", { name, phone, email });
        await refresh();
        nav("/dashboard", { replace: true });
        return;
      }
      // provider / practitioner: open wizard to submit required profile
      setWizardOpen(true);
      setStep(1);
      return;
    }

    if (role !== u.role && role !== "admin") {
      toast.error(`This account is registered as ${u.role}. Please sign in via the correct portal.`);
      return;
    }

    if ((u.role === "provider" || u.role === "practitioner") && u.approvalStatus !== "approved") {
      nav("/pending-approval", { replace: true });
      return;
    }

    nav("/dashboard", { replace: true });
  }

  async function onSubmitAuth(e) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        if (name) await updateProfile(cred.user, { displayName: name });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      await handlePostLogin();
    } catch (err) {
      toast.error(err?.message || "Authentication failed");
    } finally {
      setBusy(false);
    }
  }

  async function submitWizard() {
    setBusy(true);
    try {
      if (role === "provider") {
        await http.post("/registrations/provider/submit", {
          basic: { fullName: name || auth.currentUser?.displayName || "", email, phone },
          business: {
            businessName: providerBusiness.businessName,
            description: providerBusiness.description,
            address: "",
            city: providerBusiness.city,
            country: providerBusiness.country,
            lat: 0,
            lng: 0
          },
          portfolio: {},
          selfAssessment: {}
        });
      } else if (role === "practitioner") {
        await http.post("/registrations/practitioner/submit", {
          personal: { fullName: name || auth.currentUser?.displayName || "", email, phone },
          expertise: {
            bio: practitionerInfo.bio,
            tags: practitionerInfo.tags.split(",").map((x) => x.trim()).filter(Boolean),
            languages: practitionerInfo.languages.split(",").map((x) => x.trim()).filter(Boolean)
          },
          documents: {}
        });
      }

      await refresh();
      nav("/pending-approval", { replace: true });
      toast.success("Registration submitted. Await admin approval.");
    } catch (err) {
      toast.error(err.friendlyMessage || "Submission failed");
    } finally {
      setBusy(false);
    }
  }

  const header = RoleHeader({ role });

  return (
    <div className="grid lg:grid-cols-2 gap-8 items-start">
      <div className="space-y-4">
        <h1 className="text-3xl font-semibold">{header.title}</h1>
        <p className="text-slate-600">{header.sub}</p>
        <div className="flex gap-2">
          <Button variant={mode === "signin" ? "primary" : "secondary"} onClick={() => setMode("signin")}>Sign in</Button>
          <Button variant={mode === "signup" ? "primary" : "secondary"} onClick={() => setMode("signup")}>Create account</Button>
        </div>
      </div>

      <Card className="p-6">
        <form className="space-y-4" onSubmit={onSubmitAuth}>
          {mode === "signup" ? (
            <div className="grid grid-cols-1 gap-4">
              <Input label="Full name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" required />
              <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Optional" />
            </div>
          ) : null}

          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />

          <Button className="w-full" disabled={busy}>
            {mode === "signup" ? "Create account" : "Sign in"}
          </Button>

          <p className="text-xs text-slate-500">
            By continuing, you agree to the platform policies. If you register as Provider/Practitioner, your account requires admin approval.
          </p>
        </form>
      </Card>

      {wizardOpen ? (
        <div className="lg:col-span-2">
          <Card className="p-6">
            <div className="flex items-start justify-between gap-6 flex-wrap">
              <div>
                <h2 className="text-lg font-semibold">Complete your {role} registration</h2>
                <p className="text-sm text-slate-600">This takes 2 minutes. You can edit later in your dashboard.</p>
              </div>
              <Stepper steps={["Details", "Profile", "Submit"]} current={step} />
            </div>

            <div className="mt-6 grid gap-4">
              {step === 1 ? (
                <>
                  <div className="grid md:grid-cols-2 gap-4">
                    <Input label="Full name" value={name} onChange={(e) => setName(e.target.value)} required />
                    <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
                  </div>
                  <div className="flex justify-end">
                    <Button onClick={() => setStep(2)}>Next</Button>
                  </div>
                </>
              ) : null}

              {step === 2 && role === "provider" ? (
                <>
                  <div className="grid md:grid-cols-2 gap-4">
                    <Input label="Business name" value={providerBusiness.businessName} onChange={(e) => setProviderBusiness({ ...providerBusiness, businessName: e.target.value })} required />
                    <Input label="City" value={providerBusiness.city} onChange={(e) => setProviderBusiness({ ...providerBusiness, city: e.target.value })} />
                    <Input label="Country" value={providerBusiness.country} onChange={(e) => setProviderBusiness({ ...providerBusiness, country: e.target.value })} />
                    <Input label="Short description" value={providerBusiness.description} onChange={(e) => setProviderBusiness({ ...providerBusiness, description: e.target.value })} />
                  </div>
                  <div className="flex justify-between">
                    <Button variant="secondary" onClick={() => setStep(1)}>Back</Button>
                    <Button onClick={() => setStep(3)}>Next</Button>
                  </div>
                </>
              ) : null}

              {step === 2 && role === "practitioner" ? (
                <>
                  <Input label="Short bio" value={practitionerInfo.bio} onChange={(e) => setPractitionerInfo({ ...practitionerInfo, bio: e.target.value })} />
                  <Input label="Expertise tags (comma separated)" value={practitionerInfo.tags} onChange={(e) => setPractitionerInfo({ ...practitionerInfo, tags: e.target.value })} />
                  <Input label="Languages (comma separated)" value={practitionerInfo.languages} onChange={(e) => setPractitionerInfo({ ...practitionerInfo, languages: e.target.value })} />
                  <div className="flex justify-between">
                    <Button variant="secondary" onClick={() => setStep(1)}>Back</Button>
                    <Button onClick={() => setStep(3)}>Next</Button>
                  </div>
                </>
              ) : null}

              {step === 3 ? (
                <>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm text-slate-700">
                      Submitting will create a {role} account in Culinary Connect with status <b>pending</b>. The admin will review and approve.
                    </p>
                  </div>
                  <div className="flex justify-between">
                    <Button variant="secondary" onClick={() => setStep(2)}>Back</Button>
                    <Button disabled={busy} onClick={submitWizard}>Submit registration</Button>
                  </div>
                </>
              ) : null}
            </div>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
