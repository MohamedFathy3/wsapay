// src/components/wsa/PhoneInput.tsx
import { useState, useEffect, useRef } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import { Country } from "@/services/country.service";

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  countries: Country[];
  defaultCountry?: Country;
  placeholder?: string;
  className?: string;
  required?: boolean;
  disabled?: boolean;
}

export function PhoneInput({
  value,
  onChange,
  countries,
  defaultCountry,
  placeholder = "Enter phone number",
  className = "",
  required = false,
  disabled = false,
}: PhoneInputProps) {
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(
    defaultCountry || null,
  );
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredCountries, setFilteredCountries] =
    useState<Country[]>(countries);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // ✅ فلترة الدول عند البحث
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredCountries(countries);
      return;
    }
    const query = searchQuery.toLowerCase();
    setFilteredCountries(
      countries.filter(
        (c) =>
          c.name.toLowerCase().includes(query) ||
          c.code.toLowerCase().includes(query) ||
          c.key.includes(query),
      ),
    );
  }, [searchQuery, countries]);

  // ✅ تحديث القيمة عند تغيير الرقم أو الدولة
  useEffect(() => {
    if (selectedCountry && phoneNumber) {
      onChange(`${selectedCountry.key}${phoneNumber}`);
    }
  }, [selectedCountry, phoneNumber, onChange]);

  // ✅ إغلاق القائمة عند الضغط خارجها
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ✅ اختيار دولة
  const selectCountry = (country: Country) => {
    setSelectedCountry(country);
    setIsDropdownOpen(false);
    setSearchQuery("");
    inputRef.current?.focus();
  };

  return (
    <div className={`relative ${className}`}>
      <div className="flex items-center calm-input focus-within:shadow-[0_0_0_3px_color-mix(in_oklab,var(--primary)_18%,transparent)]">
        {/* ✅ زر اختيار الدولة */}
        <button
          type="button"
          onClick={() => !disabled && setIsDropdownOpen(!isDropdownOpen)}
          className="flex items-center gap-1 px-3 py-2 text-sm hover:bg-secondary/50 rounded-l-lg transition-colors min-w-[70px]"
          disabled={disabled}
        >
          {selectedCountry ? (
            <>
              <img
                src={selectedCountry.flag}
                alt={selectedCountry.code}
                className="h-5 w-7 object-cover rounded"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "https://via.placeholder.com/28x20?text=🌍";
                }}
              />
              <span className="font-medium">+{selectedCountry.key}</span>
            </>
          ) : (
            <span className="text-muted-foreground">🌍</span>
          )}
          <ChevronDown
            className={`h-4 w-4 transition-transform ${isDropdownOpen ? "rotate-180" : ""}`}
          />
        </button>

        {/* ✅ إدخال الرقم */}
        <input
          ref={inputRef}
          type="tel"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value.replace(/\s/g, ""))}
          placeholder={placeholder}
          className="flex-1 bg-transparent px-3 py-2 text-sm min-w-0"
          required={required}
          disabled={disabled}
        />
      </div>

      {/* ✅ Dropdown الدول */}
      {isDropdownOpen && !disabled && (
        <div
          ref={dropdownRef}
          className="absolute z-50 mt-1 w-full max-h-60 overflow-auto rounded-lg bg-popover shadow-xl"
        >
          {/* ✅ Search */}
          <div className="sticky top-0 bg-popover p-2 ">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search country..."
                className="w-full rounded-lg bg-secondary/50 pl-9 pr-3 py-1.5 text-sm "
                autoFocus
              />
            </div>
          </div>

          {/* ✅ List */}
          <div className="py-1">
            {filteredCountries.length > 0 ? (
              filteredCountries.map((country) => (
                <button
                  key={country.id}
                  type="button"
                  onClick={() => selectCountry(country)}
                  className={`flex w-full items-center gap-3 px-3 py-2 text-sm hover:bg-secondary transition-colors ${
                    selectedCountry?.id === country.id ? "bg-primary/10" : ""
                  }`}
                >
                  <img
                    src={country.flag}
                    alt={country.code}
                    className="h-5 w-7 object-cover rounded"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        "https://via.placeholder.com/28x20?text=🌍";
                    }}
                  />
                  <span className="flex-1 text-left truncate">
                    {country.name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    +{country.key}
                  </span>
                </button>
              ))
            ) : (
              <p className="px-3 py-4 text-center text-sm text-muted-foreground">
                No countries found
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
