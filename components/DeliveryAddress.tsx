"use client";
import { useEffect, useState } from "react";

const empty = { street: "", district: "", city: "", uf: "" };
export default function DeliveryAddress({
  onAddressChange,
}: {
  onAddressChange: () => void;
}) {
  const [cep, setCep] = useState("");
  const [address, setAddress] = useState(empty);
  const [status, setStatus] = useState("");
  useEffect(onAddressChange, [address, cep, onAddressChange]);
  useEffect(() => {
    if (cep.length !== 8) return;
    const controller = new AbortController();
    async function lookup() {
      setStatus("Consultando CEP…");
      try {
        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`, {
          signal: AbortSignal.any([
            controller.signal,
            AbortSignal.timeout(8000),
          ]),
        });
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (controller.signal.aborted) return;
        if (data.erro) {
          setStatus(
            "CEP não encontrado. Confira o CEP ou preencha o endereço manualmente.",
          );
          return;
        }
        setAddress((current) => ({
          street: current.street || data.logradouro || "",
          district: current.district || data.bairro || "",
          city: current.city || data.localidade || "",
          uf: current.uf || data.uf || "",
        }));
        setStatus("Confira o endereço e complete os campos em branco.");
      } catch {
        if (!controller.signal.aborted)
          setStatus("Consulta indisponível. Preencha o endereço manualmente.");
      }
    }
    lookup();
    return () => controller.abort();
  }, [cep]);

  function bind(key: keyof typeof empty) {
    return {
      name: key,
      required: true,
      value: address[key],
      onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        setAddress((prev) => ({
          ...prev,
          [key]: key === "uf" ? value.toUpperCase() : value,
        }));
      },
    };
  }
  return (
    <>
      <label className="grid min-w-0 gap-[7px] font-bold">
        CEP
        <input
          className="w-full min-w-0 rounded-[10px] border border-sage bg-white px-2.5 py-3 text-[16px] font-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          name="cep"
          required
          inputMode="numeric"
          autoComplete="postal-code"
          placeholder="00000-000"
          pattern="[0-9]{5}-[0-9]{3}"
          value={cep.replace(/^(\d{5})(\d+)/, "$1-$2")}
          onChange={(e) => {
            const next = e.target.value.replace(/\D/g, "").slice(0, 8);
            if (next === cep) return;
            setCep(next);
            setAddress(empty);
            setStatus("");
          }}
        />
      </label>
      {status && (
        <p className="text-[14px] leading-[1.55] text-muted" role="status">
          {status}
        </p>
      )}
      <div className="grid grid-cols-[minmax(0,1fr)_110px] items-start gap-3">
        <label className="grid min-w-0 gap-[7px] font-bold">
          Rua ou avenida
          <input
            className="w-full min-w-0 rounded-[10px] border border-sage bg-white px-2.5 py-3 text-[16px] font-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            {...bind("street")}
            autoComplete="address-line1"
            pattern=".*\S.*"
            maxLength={150}
          />
        </label>
        <label className="grid min-w-0 gap-[7px] font-bold">
          Número
          <input
            className="w-full min-w-0 rounded-[10px] border border-sage bg-white px-2.5 py-3 text-[16px] font-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            name="number"
            placeholder="123 ou S/N"
            required
            pattern=".*\S.*"
            maxLength={20}
          />
        </label>
      </div>
      <label className="grid min-w-0 gap-[7px] font-bold">
        Complemento (opcional)
        <input
          className="w-full min-w-0 rounded-[10px] border border-sage bg-white px-2.5 py-3 text-[16px] font-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          name="extra"
          autoComplete="address-line2"
          maxLength={100}
        />
      </label>
      <label className="grid min-w-0 gap-[7px] font-bold">
        Bairro
        <input
          className="w-full min-w-0 rounded-[10px] border border-sage bg-white px-2.5 py-3 text-[16px] font-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          {...bind("district")}
          autoComplete="address-level3"
          pattern=".*\S.*"
          maxLength={80}
        />
      </label>
      <div className="grid grid-cols-[minmax(0,1fr)_110px] items-start gap-3">
        <label className="grid min-w-0 gap-[7px] font-bold">
          Cidade
          <input
            className="w-full min-w-0 rounded-[10px] border border-sage bg-white px-2.5 py-3 text-[16px] font-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            {...bind("city")}
            autoComplete="address-level2"
            pattern=".*\S.*"
            maxLength={80}
          />
        </label>
        <label className="grid min-w-0 gap-[7px] font-bold">
          UF
          <input
            className="w-full min-w-0 rounded-[10px] border border-sage bg-white px-2.5 py-3 text-[16px] font-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            {...bind("uf")}
            autoComplete="address-level1"
            pattern="[A-Z]{2}"
            maxLength={2}
          />
        </label>
      </div>
    </>
  );
}
