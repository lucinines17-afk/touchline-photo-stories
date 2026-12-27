import { describe,it,expect } from "vitest";
import { formatPrice, PHOTO_PRICE_CENTS, isValidCpf, isValidPhone, orderStatusLabels, canDownloadOrder } from "@/lib/orders";
describe("regras de compra BODART",()=>{
 it("não libera pedido apenas criado",()=>expect(canDownloadOrder("waiting_payment","cliente-a","cliente-a")).toBe(false));
 it("não libera pedido em análise",()=>expect(canDownloadOrder("under_review","cliente-a","cliente-a")).toBe(false));
 it("não libera pedido recusado",()=>expect(canDownloadOrder("payment_rejected","cliente-a","cliente-a")).toBe(false));
 it("libera pedido aprovado ao próprio cliente",()=>expect(canDownloadOrder("payment_approved","cliente-a","cliente-a")).toBe(true));
 it("não libera pedido aprovado de outro cliente",()=>expect(canDownloadOrder("payment_approved","cliente-a","cliente-b")).toBe(false));
 it("cobra R$ 12 por foto",()=>expect(PHOTO_PRICE_CENTS).toBe(1200));
 it("calcula três fotos a R$ 36",()=>expect(formatPrice(3*PHOTO_PRICE_CENTS).replace(/\s/g," ")).toBe("R$ 36,00"));
 it("aceita CPF com dígitos verificadores válidos",()=>expect(isValidCpf("529.982.247-25")).toBe(true));
 it("recusa CPF com dígitos incorretos",()=>expect(isValidCpf("529.982.247-26")).toBe(false));
 it("recusa CPF de números repetidos",()=>expect(isValidCpf("111.111.111-11")).toBe(false));
 it("exige telefone com DDD",()=>expect(isValidPhone("996616183")).toBe(false));
 it("aceita telefone com DDD",()=>expect(isValidPhone("(27) 99661-6183")).toBe(true));
 it("inclui os quatro estados de conferência manual",()=>expect(Object.keys(orderStatusLabels)).toHaveLength(4));
});
