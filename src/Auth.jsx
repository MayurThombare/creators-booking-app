import React, { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  Smartphone,
  Mail,
  Eye,
  EyeOff,
  User,
  Plus,
  TriangleAlert,
  Image,
} from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { FaApple } from "react-icons/fa";
import Cropper from "react-easy-crop";
import { Modal } from "./ui";

export default function Auth({ enter }) {
  const [step, set] = useState(""),
    [email, setEmail] = useState(""),
    [phone, setPhone] = useState(""),
    [password, setPassword] = useState(""),
    [error, err] = useState(""),
    [show, setShow] = useState(false),
    [code, setCode] = useState(""),
    [seconds, setSeconds] = useState(0);
  const mobile = step === "phone",
    login = step === "login",
    signup = step === "signup",
    otp = step === "otp";
  const go = (s) => {
    set(s);
    err("");
    setPassword("");
    setShow(false);
    setCode("");
  };
  useEffect(() => {
    if (seconds) {
      let t = setTimeout(() => setSeconds(seconds - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [seconds]);
  function submit(e) {
    e.preventDefault();
    if (step === "email") {
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
        return err("Please enter a valid email address.");
      go(
        ["aanya@example.com", "demo@example.com"].includes(email.toLowerCase())
          ? "login"
          : "signup",
      );
    } else if (mobile) {
      if (!/^(91)?[6-9]\d{9}$/.test(phone.replace(/\D/g, "")))
        return err("Enter a valid Indian mobile number.");
      setSeconds(30);
      go("otp");
    } else if (otp) {
      if (code !== "482916") return err("The code didn’t match. Try again.");
      go("profile");
    } else if (login) {
      if (password !== "Creator@123")
        return err("Incorrect password. Try again or reset it.");
      enter();
    } else if (signup) {
      if (!strong)
        return err(
          "Use at least 8 characters with letters, numbers and a symbol.",
        );
      go("profile");
    } else if (step === "reset") go("inbox");
    else go("login");
  }
  const strong =
    password.length >= 8 &&
    /[a-z]/i.test(password) &&
    /\d/.test(password) &&
    /[^a-z0-9\s]/i.test(password);
  const back = () =>
    go(
      otp
        ? "phone"
        : step === "reset"
          ? "login"
          : step === "inbox"
            ? "reset"
            : "email",
    );
  return (
    <>
      <div className="landing">
        <header className="row">
          <i />
          <div className="hidden md:flex gap-8 mx-auto">
            {[1, 2, 3, 4].map((n) => (
              <span key={n}>Nav {n}</span>
            ))}
          </div>
          <button onClick={() => go("email")}>Sign In</button>
          <button className="dark" onClick={() => go("email")}>
            Join as a Creator
          </button>
        </header>
        <main>
          <small>PLACEHOLDER EYEBROW TEXT</small>
          <h1>Lo-Fi Dummy Headline Goes Here</h1>
          <p>
            Placeholder supporting copy for the dummy landing page. This text
            stands in for real messaging until content is finalized.
          </p>
          <div className="row justify-center">
            <button className="dark" onClick={() => go("email")}>
              Get Started
            </button>
            <button
              className="btn"
              onClick={() =>
                document
                  .querySelector(".placeholder")
                  .scrollIntoView({ behavior: "smooth" })
              }
            >
              Learn More
            </button>
          </div>
          <div className="placeholder">IMAGE PLACEHOLDER</div>
        </main>
      </div>
      {step === "profile" ? (
        <Profile back={() => go("email")} enter={enter} />
      ) : (
        step && (
          <Modal kind="auth" close={() => go("")}>
            <form onSubmit={submit} key={step} noValidate>
              {mobile || step === "email" ? (
                <>
                  <center>
                    <div className="logo" />
                    <h3>Welcome to Creators.app</h3>
                    <p>Please sign in or sign up below.</p>
                  </center>
                  <div className="row between my-6">
                    <b>{mobile ? "Mobile number" : "Email"}</b>
                    <button
                      type="button"
                      onClick={() => go(mobile ? "email" : "phone")}
                    >
                      {mobile ? <Mail /> : <Smartphone />} Use{" "}
                      {mobile ? "Email" : "Mobile Number"}
                    </button>
                  </div>
                  <input
                    aria-label={mobile ? "Mobile number" : "Email"}
                    type={mobile ? "tel" : "email"}
                    value={mobile ? phone : email}
                    onChange={(e) => {
                      err("");
                      (mobile ? setPhone : setEmail)(e.target.value);
                    }}
                    placeholder={mobile ? "+91 00000 00000" : "you@email.com"}
                  />
                  <Error text={error} />
                  <button
                    className="dark wide"
                    disabled={mobile ? !phone : !email}
                  >
                    {mobile ? "Send Code" : "Continue with Email"}
                  </button>
                  {!mobile && (
                    <div className="social">
                      {["Google", "Apple"].map((n, i) => (
                        <button
                          type="button"
                          key={n}
                          className="btn"
                          onClick={() => go("profile")}
                        >
                          {i ? <FaApple /> : <FcGoogle />}Sign in with {n}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <>
                  <button type="button" aria-label="Back" onClick={back}>
                    <ArrowLeft />
                  </button>
                  {!otp && (
                    <div className="strip row between my-6">
                      {email}
                      <button type="button" onClick={() => go("email")}>
                        Edit
                      </button>
                    </div>
                  )}
                  <h3>
                    {otp
                      ? "Enter verification code"
                      : login
                        ? "Enter your password"
                        : signup
                          ? "Create a password"
                          : step === "reset"
                            ? "Reset your password"
                            : "Check your inbox"}
                  </h3>
                  <p>
                    {otp
                      ? "We sent a 6-digit code to " + phone
                      : login
                        ? "Welcome back! Enter your password to continue."
                        : signup
                          ? "You’re creating a new Creators.app account."
                          : step === "reset"
                            ? "We’ll send a reset link to the email above."
                            : "We’ve sent a password reset link to " +
                              email +
                              "."}
                  </p>
                  {otp ? (
                    <>
                      <div className="digits">
                        {Array.from({ length: 6 }, (_, i) => (
                          <input
                            key={i}
                            aria-label={"Digit " + (i + 1)}
                            inputMode="numeric"
                            value={code[i] || ""}
                            onFocus={(e) => e.target.select()}
                            onKeyDown={(e) => {
                              if (e.key === "Backspace" && !code[i]) {
                                setCode(code.slice(0, -1));
                                e.target.previousElementSibling?.focus();
                              }
                            }}
                            onChange={(e) => {
                              const v = e.target.value.replace(/\D/g, "");
                              const next = (
                                code.slice(0, i) +
                                v +
                                code.slice(i + 1)
                              ).slice(0, 6);
                              setCode(next);
                              err("");
                              e.target.parentNode.children[
                                Math.min(5, next.length)
                              ].focus();
                            }}
                          />
                        ))}
                      </div>
                      <Error text={error} />
                      <center className="mt-5 text-sm">
                        Didn’t get a code?{" "}
                        <button
                          type="button"
                          disabled={!!seconds}
                          onClick={() => {
                            setSeconds(30);
                            setCode("");
                            err("");
                          }}
                        >
                          Resend
                          {seconds
                            ? " in 00:" + String(seconds).padStart(2, "0")
                            : ""}
                        </button>
                      </center>
                    </>
                  ) : null}
                  {(login || signup) && (
                    <>
                      <div className="relative mt-6">
                        <input
                          placeholder={
                            login ? "Enter your password" : "Create a password"
                          }
                          type={show ? "text" : "password"}
                          autoComplete="off"
                          value={password}
                          onBlur={() => {
                            if (signup && password && !strong)
                              err(
                                "Use at least 8 characters with letters, numbers and a symbol.",
                              );
                          }}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            err("");
                          }}
                        />
                        <button
                          aria-label="Toggle password"
                          className="absolute right-4 top-4"
                          type="button"
                          onClick={() => setShow(!show)}
                        >
                          {show ? <EyeOff /> : <Eye />}
                        </button>
                      </div>
                      <Error text={error} />
                      {login ? (
                        <div className="text-right mt-3">
                          <button type="button" onClick={() => go("reset")}>
                            Forgot password?
                          </button>
                        </div>
                      ) : (
                        !error && (
                          <p className="text-sm">
                            Use 8+ characters with a mix of letters, numbers &
                            symbols.
                          </p>
                        )
                      )}
                    </>
                  )}
                  <button
                    className="dark wide"
                    disabled={
                      otp
                        ? code.length !== 6
                        : signup
                          ? !strong
                          : login
                            ? !password
                            : false
                    }
                  >
                    {otp
                      ? "Verify"
                      : login
                        ? "Log In"
                        : signup
                          ? "Create Account"
                          : step === "reset"
                            ? "Send Reset Link"
                            : "Back to Log In"}
                  </button>
                  {step === "inbox" && (
                    <p className="mt-5">
                      Didn’t get it?{" "}
                      <button type="button" onClick={() => go("reset")}>
                        Resend link
                      </button>
                    </p>
                  )}
                </>
              )}
            </form>
          </Modal>
        )
      )}
    </>
  );
}
function Error({ text }) {
  return text ? (
    <p role="alert">
      <TriangleAlert /> {text}
    </p>
  ) : null;
}
function Profile({ back, enter }) {
  const [first, setFirst] = useState(""),
    [last, setLast] = useState(""),
    [user, setUser] = useState(""),
    [photo, setPhoto] = useState(""),
    [image, setImage] = useState(""),
    [error, setError] = useState(""),
    [crop, setCrop] = useState({ x: 0, y: 0 }),
    [zoom, setZoom] = useState(1),
    [area, setArea] = useState(null);
  const ref = useRef();
  function upload(e) {
    const f = e.target.files[0];
    if (!f) return;
    e.target.value = "";
    if (
      f.size > 2 * 1024 * 1024 ||
      !["image/png", "image/jpeg"].includes(f.type)
    )
      return setError("Choose a PNG or JPG under 2 MB.");
    const reader = new FileReader();
    reader.onload = async () => {
      const probe = document.createElement("img");
      probe.src = reader.result;
      try {
        await probe.decode();
      } catch {
        return setError("Upload failed");
      }
      setImage(reader.result);
      setZoom(1);
      setCrop({ x: 0, y: 0 });
      setArea(null);
      setError("");
    };
    reader.onerror = () => setError("Upload failed");
    reader.readAsDataURL(f);
  }
  async function save() {
    try {
      const img = document.createElement("img");
      img.src = image;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = c.height = 320;
      c.getContext("2d").drawImage(
        img,
        area.x,
        area.y,
        area.width,
        area.height,
        0,
        0,
        320,
        320,
      );
      setPhoto(c.toDataURL("image/jpeg"));
      setImage("");
    } catch {
      setError("Upload failed");
      setImage("");
    }
  }
  return (
    <Modal
      width={440}
      kind="auth profile"
      close={() => (image ? setImage("") : back())}
    >
      <input
        hidden
        ref={ref}
        type="file"
        accept="image/png,image/jpeg"
        onChange={upload}
      />
      {error === "Upload failed" ? (
        <center>
          <h2>Upload failed</h2>
          <p>Check your connection and try again.</p>
          <div className="strip py-24 my-5">
            <TriangleAlert /> Upload failed
          </div>
          <button onClick={() => setError("")}>Cancel</button>{" "}
          <button className="dark" onClick={() => ref.current.click()}>
            Try Again
          </button>
        </center>
      ) : image ? (
        <>
          <center>
            <h2>Crop your photo</h2>
            <p>
              For best results, use a PNG or JPG image at least 300 × 300px.
            </p>
          </center>
          <div className="relative aspect-square my-4">
            <Cropper
              image={image}
              crop={crop}
              zoom={zoom}
              aspect={1}
              cropShape="round"
              showGrid={false}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={(_, a) => setArea(a)}
              onMediaError={() => {
                setImage("");
                setError("Upload failed");
              }}
            />
          </div>
          <div className="row">
            <Image />
            <input
              aria-label="Zoom"
              type="range"
              min="1"
              max="3"
              step=".01"
              value={zoom}
              onChange={(e) => setZoom(+e.target.value)}
            />
            <Image />
          </div>
          <div className="split mt-5">
            <button onClick={() => setImage("")}>Cancel</button>
            <button className="dark" disabled={!area} onClick={save}>
              Save Photo
            </button>
          </div>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (["aanya", "admin"].includes(user))
              return setError("Username already taken");
            if (!photo) return setError("Please upload a profile photo");
            enter({ first, last, user, photo });
          }}
        >
          <center>
            <h1>Complete your profile</h1>
            <p>This is how fans will see you.</p>
            <button
              className="photo"
              type="button"
              aria-label="Upload photo"
              onClick={() => ref.current.click()}
            >
              {photo ? (
                <img src={photo} />
              ) : (
                <>
                  <User size={42} />
                  <Plus />
                </>
              )}
            </button>
            {photo && (
              <button
                type="button"
                className="block underline"
                onClick={() => ref.current.click()}
              >
                Replace Photo
              </button>
            )}
            {!error.includes("Username") && <Error text={error} />}
          </center>
          <div className="split">
            <label>
              First Name
              <input
                value={first}
                placeholder="First name"
                onChange={(e) => setFirst(e.target.value)}
              />
            </label>
            <label>
              Last Name
              <input
                value={last}
                placeholder="Last name"
                onChange={(e) => setLast(e.target.value)}
              />
            </label>
          </div>
          <label>
            Username
            <input
              placeholder="Choose a username"
              value={user}
              onChange={(e) => {
                setError("");
                setUser(
                  e.target.value.toLowerCase().replace(/[^a-z0-9_.]/g, ""),
                );
              }}
            />
          </label>
          {error.includes("Username") && (
            <>
              <Error text={error} />
              <button
                type="button"
                onClick={() => {
                  setUser(user + "01");
                  setError("");
                }}
              >
                Try {user}01
              </button>
            </>
          )}
          <center className="mt-5 text-xs text-gray-500">
            creators.app/{user || "username"}
          </center>
          <button
            className="wide dark"
            style={{ background: photo ? "#5731ff" : "" }}
            disabled={!first.trim() || !last.trim() || !user}
          >
            Continue
          </button>
        </form>
      )}
    </Modal>
  );
}
