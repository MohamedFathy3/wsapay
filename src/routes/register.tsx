/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  createFileRoute,
  Link,
  redirect,
  useNavigate,
} from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Globe,
  Lock,
  Mail,
  User,
  Loader2,
  Camera,
  X,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import heroBg from "@/assets/login-hero.jpg";
import { Logo } from "@/components/wsa/Logo";
import { WorldMapLines } from "@/components/wsa/WorldMapLines";
import { PhoneInput } from "@/components/wsa/PhoneInput";
import api from "@/lib/api";
import { toast } from "sonner";
import { tokenService } from "@/services/token.service";
import { countryService, Country } from "@/services/country.service";
import { NetworkFilter } from "@/components/partners/NetworkFilter";
import { useNetworks } from "@/hooks/useNetworks";
import { FieldError, invalidClass } from "@/components/wsa/FieldError";
import {
  extractApiError,
  extractFieldErrors,
  fieldLabel,
  focusFirstField,
} from "@/lib/api-error";
import { useCountryDetection } from "@/hooks/useCountryDetection";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Register — LNF Pay" },
      { name: "description", content: "Apply for a new LNF Pay account." },
    ],
  }),
  beforeLoad: async () => {
    const token = tokenService.getToken();
    if (token) {
      throw redirect({
        to: "/dashboard",
      });
    }
  },
  component: RegisterPage,
});

// ✅ حذف Fax و Currency من FORM_FIELDS
const FORM_FIELDS = [
  { key: "name", label: "Company Name", type: "text", required: true },
  { key: "display_name", label: "Display Name", type: "text", required: false },
  {
    key: "email_company",
    label: "Company Email",
    type: "email",
    required: true,
  },
  // ✅ Phone Number هنضيفها بشكل منفصل مع كود الدولة
  {
    key: "address_one",
    label: "Address Line 1",
    type: "text",
    required: false,
  },
  {
    key: "address_two",
    label: "Address Line 2",
    type: "text",
    required: false,
  },
  { key: "city", label: "City", type: "text", required: false },
  { key: "state", label: "State / Province", type: "text", required: false },
  { key: "postal_code", label: "Postal Code", type: "text", required: false },
  // ❌ Fax شيلناه
];

const ADMIN_FIELDS = [
  {
    key: "first_name_administrator",
    label: "First Name",
    type: "text",
    required: false,
  },
  {
    key: "middle_name_administrator",
    label: "Middle Name",
    type: "text",
    required: false,
  },
  {
    key: "last_name_administrator",
    label: "Last Name",
    type: "text",
    required: false,
  },
  {
    key: "mobile_administrator",
    label: "Mobile Number",
    type: "text",
    required: false,
  },
  {
    key: "phone_administrator",
    label: "Phone Number",
    type: "text",
    required: false,
  },
  { key: "email", label: "Email Address", type: "email", required: true },
];

function RegisterPage() {
  const navigate = useNavigate();
  const { location: detectedLocation, isLoading: isDetectingLocation } =
    useCountryDetection();

  const [formData, setFormData] = useState<any>({});
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [countries, setCountries] = useState<Country[]>([]);
  const [selectedLogo, setSelectedLogo] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [networkId, setNetworkId] = useState<number | null>(null);
  // أخطاء السيرفر لكل حقل (422 من /application-form)
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({});
  const clearError = (key: string) =>
    setServerErrors((prev: Record<string, string>) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  const networksQuery = useNetworks();
  const networks = networksQuery.data ?? [];
  const [isSearchingCountry, setIsSearchingCountry] = useState(false);
  const [countrySearchQuery, setCountrySearchQuery] = useState("");
  const [filteredCountries, setFilteredCountries] = useState<Country[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const countryDropdownRef = useRef<HTMLDivElement>(null);

  // ✅ جلب الدول
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const data = await countryService.getAllCountries();
        setCountries(data);
        setFilteredCountries(data);
      } catch (error) {
        console.error("Error loading countries:", error);
        toast.error("Failed to load countries.");
      }
    };
    fetchCountries();
  }, []);

  // ✅ اختيار الدولة تلقائياً من الـ IP
  //  useEffect(() => {
  //   if (detectedLocation && countries.length > 0) {
  //     const matched = countries.find(
  //       (c) => c.code === detectedLocation.countryCode
  //     );
  //     if (matched) {
  //       setSelectedCountry(matched);
  //       setFormData((prev: any) => ({ ...prev, country_id: matched.id }));
  //     }
  //   }
  // }, [detectedLocation, countries]);

  // ✅ البحث عن الدول
  useEffect(() => {
    if (!countrySearchQuery.trim()) {
      setFilteredCountries(countries);
      return;
    }
    const query = countrySearchQuery.toLowerCase();
    setFilteredCountries(
      countries.filter(
        (c) =>
          c.name.toLowerCase().includes(query) ||
          c.code.toLowerCase().includes(query),
      ),
    );
  }, [countrySearchQuery, countries]);

  // ✅ إغلاق دروبداون الدول
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        countryDropdownRef.current &&
        !countryDropdownRef.current.contains(e.target as Node)
      ) {
        setIsSearchingCountry(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    clearError(name);
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedLogo(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    setSelectedLogo(null);
    setLogoPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleCountrySelect = (country: Country) => {
    setSelectedCountry(country);
    setFormData((prev: any) => ({ ...prev, country_id: country.id }));
    clearError("country_id");
    setIsSearchingCountry(false);
    setCountrySearchQuery("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // ✅ Validation
    if (!formData.name || !formData.email_company || !formData.email) {
      toast.error("Please fill in all required fields.");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    if (password !== passwordConfirmation) {
      toast.error("Passwords do not match.");
      return;
    }
    if (!selectedCountry) {
      toast.error("Please select a country.");
      return;
    }
    if (networks.length > 0 && !networkId) {
      toast.error("Please select your network.");
      return;
    }

    setIsSubmitting(true);
    setServerErrors({});
    try {
      const submitData = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          submitData.append(key, String(value));
        }
      });

      // ✅ إضافة رقم الهاتف مع كود الدولة
      if (phoneNumber && selectedCountry) {
        submitData.append("phone", `${selectedCountry.key}${phoneNumber}`);
      }

      if (networkId) submitData.append("network_id", String(networkId));
      submitData.append("password", password);
      if (selectedLogo) {
        submitData.append("logo", selectedLogo);
      }

      const response = await api.post("/application-form", submitData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Application submitted successfully! 🎉");
      setTimeout(() => navigate({ to: "/" }), 2000);
    } catch (error: unknown) {
      const fields = extractFieldErrors(error);
      if (Object.keys(fields).length) {
        setServerErrors(fields);
        toast.error("Please fix the highlighted fields.");
        setTimeout(() => focusFirstField(Object.keys(fields)));
      } else {
        toast.error(extractApiError(error, "Registration failed."));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="grid flex-1 lg:grid-cols-2">
        {/* ✅ الجانب الأيسر */}
        <section
          className="brand-panel relative overflow-hidden px-8 py-12 lg:px-14 lg:py-16"
          style={{
            backgroundImage: `linear-gradient(120deg, oklch(0.223 0.059 255.7 / 0.92), oklch(0.34 0.07 240 / 0.84)), url(${heroBg})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <WorldMapLines className="pointer-events-none absolute inset-x-0 top-[18%] h-3/5 w-full opacity-90" />
          <div className="relative">
            <Logo light />
            <h1 className="mt-12 max-w-md text-4xl font-extrabold leading-tight text-white lg:text-5xl">
              Join LNF Pay
              <br />
              <span className="text-brand-magenta">Start your journey.</span>
            </h1>
            <p className="mt-5 max-w-md text-white/70">
              Apply for a LNF Pay account and start managing your business
              payments.
            </p>
          </div>
        </section>

        {/* ✅ الجانب الأيمن - الفورم */}
        <section className="flex flex-col bg-background px-6 py-8 lg:px-14 overflow-y-auto">
          <div className="mx-auto w-full max-w-2xl surface-card p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-3xl font-bold">Apply Now</h2>
              <Link
                to="/"
                className="text-sm font-semibold text-primary hover:underline"
              >
                Already have an account? Sign In
              </Link>
            </div>
            <p className="text-sm text-muted-foreground mb-6">
              Fill in the details below to apply for a LNF Pay account.
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* ✅ Company Information */}
              <div className="space-y-4">
                <h3 className="font-semibold text-sm pb-1">
                  Company Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {FORM_FIELDS.map((field) => (
                    <div key={field.key}>
                      <label className="text-xs font-semibold text-muted-foreground block mb-1">
                        {field.label}{" "}
                        {field.required && (
                          <span className="text-destructive">*</span>
                        )}
                      </label>
                      <input
                        type={field.type}
                        name={field.key}
                        value={formData[field.key] || ""}
                        onChange={handleChange}
                        className={`w-full calm-input px-3 py-2 text-sm${invalidClass(serverErrors[field.key])}`}
                        required={field.required}
                        aria-invalid={Boolean(serverErrors[field.key])}
                        aria-describedby={
                          serverErrors[field.key] ? `${field.key}-error` : undefined
                        }
                      />
                      <FieldError
                        id={`${field.key}-error`}
                        message={serverErrors[field.key]}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* ✅ Country & Phone */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* ✅ Country - مع Search و Flag */}
                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1">
                    Country <span className="text-destructive">*</span>
                  </label>
                  <div
                    className={`relative rounded-lg${invalidClass(serverErrors["country_id"])}`}
                    ref={countryDropdownRef}
                    data-field="country_id"
                  >
                    <button
                      type="button"
                      onClick={() => setIsSearchingCountry(!isSearchingCountry)}
                      className="flex w-full items-center gap-3 calm-input px-3 py-2 text-sm hover:bg-secondary/50 transition-colors"
                    >
                      {selectedCountry ? (
                        <>
                          <img
                            src={selectedCountry.flag}
                            alt={selectedCountry.code}
                            className="h-5 w-7 object-cover rounded"
                          />
                          <span className="flex-1 text-left truncate">
                            {selectedCountry.name}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            +{selectedCountry.key}
                          </span>
                        </>
                      ) : (
                        <>
                          <Globe className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">
                            {isDetectingLocation
                              ? "Detecting..."
                              : "Select country"}
                          </span>
                        </>
                      )}
                    </button>

                    {/* ✅ Dropdown مع Search */}
                    {isSearchingCountry && (
                      <div className="absolute z-50 mt-1 w-full max-h-60 overflow-auto rounded-lg bg-popover shadow-xl">
                        <div className="sticky top-0 bg-popover p-2 ">
                          <input
                            value={countrySearchQuery}
                            onChange={(e) =>
                              setCountrySearchQuery(e.target.value)
                            }
                            placeholder="Search country..."
                            className="w-full rounded-lg bg-secondary/50 px-3 py-1.5 text-sm "
                            autoFocus
                          />
                        </div>
                        <div className="py-1">
                          {filteredCountries.map((country) => (
                            <button
                              key={country.id}
                              type="button"
                              onClick={() => handleCountrySelect(country)}
                              className={`flex w-full items-center gap-3 px-3 py-2 text-sm hover:bg-secondary transition-colors ${
                                selectedCountry?.id === country.id
                                  ? "bg-primary/10"
                                  : ""
                              }`}
                            >
                              <img
                                src={country.flag}
                                alt={country.code}
                                className="h-5 w-7 object-cover rounded"
                              />
                              <span className="flex-1 text-left truncate">
                                {country.name}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                +{country.key}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  <FieldError message={serverErrors["country_id"]} />
                </div>

                {/* ✅ Phone Input مع Country Code */}
                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1">
                    Phone Number
                  </label>
                  <PhoneInput
                    value={phoneNumber}
                    onChange={(v: string) => {
                      setPhoneNumber(v);
                      clearError("phone");
                    }}
                    countries={countries}
                    defaultCountry={selectedCountry || undefined}
                    placeholder="Enter phone number"
                    className="w-full"
                  />
                  <FieldError message={serverErrors["phone"]} />
                </div>
              </div>

              {/* ✅ Network — الاسم واللوجو */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1">
                  Network{" "}
                  {networks.length > 0 && <span className="text-destructive">*</span>}
                </label>
                {networksQuery.isError ? (
                  <p className="text-sm text-destructive">
                    Networks could not be loaded. Please refresh the page.
                  </p>
                ) : (
                  <NetworkFilter
                    networks={networks}
                    selectedId={networkId}
                    onSelect={(id) => {
                      setNetworkId(id);
                      clearError("network_id");
                    }}
                    placeholder={networksQuery.isLoading ? "Loading networks…" : "Select your network"}
                    allowAll={false}
                    align="left"
                    block
                  />
                )}
                <FieldError message={serverErrors["network_id"]} />
              </div>

              {/* ✅ Administrator Information */}
              <div className="space-y-4">
                <h3 className="font-semibold text-sm pb-1">
                  Administrator Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {ADMIN_FIELDS.map((field) => (
                    <div key={field.key}>
                      <label className="text-xs font-semibold text-muted-foreground block mb-1">
                        {field.label}{" "}
                        {field.required && (
                          <span className="text-destructive">*</span>
                        )}
                      </label>
                      <input
                        type={field.type}
                        name={field.key}
                        value={formData[field.key] || ""}
                        onChange={handleChange}
                        className={`w-full calm-input px-3 py-2 text-sm${invalidClass(serverErrors[field.key])}`}
                        required={field.required}
                        aria-invalid={Boolean(serverErrors[field.key])}
                        aria-describedby={
                          serverErrors[field.key] ? `${field.key}-error` : undefined
                        }
                      />
                      <FieldError
                        id={`${field.key}-error`}
                        message={serverErrors[field.key]}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* ✅ Password */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1">
                    Password <span className="text-destructive">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        clearError("password");
                      }}
                      className={`w-full calm-input pl-9 pr-9 py-2 text-sm${invalidClass(serverErrors["password"])}`}
                      required
                      minLength={6}
                      aria-invalid={Boolean(serverErrors["password"])}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  <FieldError message={serverErrors["password"]} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1">
                    Confirm Password <span className="text-destructive">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={passwordConfirmation}
                      onChange={(e) => setPasswordConfirmation(e.target.value)}
                      className="w-full calm-input pl-9 pr-9 py-2 text-sm "
                      required
                      minLength={6}
                    />
                  </div>
                </div>
              </div>

              {/* ✅ Logo Upload */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1">
                  Company Logo
                </label>
                <div className="flex items-center gap-4">
                  {logoPreview ? (
                    <div className="relative h-20 w-20 rounded-lg border border-border overflow-hidden group">
                      <img
                        src={logoPreview}
                        alt="Logo Preview"
                        className="h-full w-full object-contain"
                      />
                      <button
                        type="button"
                        onClick={handleRemoveLogo}
                        className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-white opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex h-20 w-20 items-center justify-center rounded-lg bg-secondary/50">
                      <Camera className="h-6 w-6 text-muted-foreground" />
                    </div>
                  )}
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleLogoChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-lg bg-primary/10 px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/20"
                    >
                      {logoPreview ? "Change Logo" : "Upload Logo"}
                    </button>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      Max size: 2MB. PNG, JPG, SVG allowed.
                    </p>
                  </div>
                </div>
                <FieldError message={serverErrors["logo"]} />
              </div>

              {/* ✅ Submit */}
              {Object.keys(serverErrors).length > 0 && (
                <div
                  role="alert"
                  className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
                >
                  <p className="font-semibold">Please fix these fields:</p>
                  <ul className="mt-1 list-disc pl-5">
                    {Object.entries(serverErrors).map(([key, message]) => (
                      <li key={key}>
                        <button
                          type="button"
                          className="text-left underline-offset-2 hover:underline"
                          onClick={() => focusFirstField([key])}
                        >
                          <span className="font-semibold">{fieldLabel(key)}:</span>{" "}
                          {message}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="gradient-primary flex h-12 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold text-primary-foreground disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Submitting...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4" /> Submit Application
                  </>
                )}
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
