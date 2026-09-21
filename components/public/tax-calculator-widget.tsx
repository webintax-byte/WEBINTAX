"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { ArrowRight, TrendingDown, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export function TaxCalculatorWidget() {
  const [grossIncome, setGrossIncome] = useState<number>(1200000); // 12 Lakhs default
  const [deduction80C, setDeduction80C] = useState<number>(150000); // Max 1.5L
  const [deduction80D, setDeduction80D] = useState<number>(25000); // Health insurance
  const [hraInterest, setHraInterest] = useState<number>(100000); // Rent / Home loan

  // Calculate taxes under both regimes for FY 2024-25 / 2025-26
  const { newRegimeTax, oldRegimeTax, recommendedRegime, taxSaved } = useMemo(() => {
    // 1. New Regime (Standard Deduction = 75,000, Tax rebates up to 7 Lakhs net taxable income)
    const newTaxable = Math.max(0, grossIncome - 75000);
    let newTax = 0;

    if (newTaxable <= 300000) {
      newTax = 0;
    } else if (newTaxable <= 700000) {
      newTax = (newTaxable - 300000) * 0.05;
    } else if (newTaxable <= 1000000) {
      newTax = 20000 + (newTaxable - 700000) * 0.10;
    } else if (newTaxable <= 1200000) {
      newTax = 50000 + (newTaxable - 1000000) * 0.15;
    } else if (newTaxable <= 1500000) {
      newTax = 80000 + (newTaxable - 1200000) * 0.20;
    } else {
      newTax = 140000 + (newTaxable - 1500000) * 0.30;
    }

    // Section 87A rebate for New Regime (income up to 7L after standard deduction = zero tax)
    if (newTaxable <= 700000) {
      newTax = 0;
    }
    // Cess 4%
    newTax = newTax * 1.04;

    // 2. Old Regime (Standard deduction = 50,000 + 80C + 80D + HRA/Loan)
    const totalDeductions = 50000 + Math.min(150000, deduction80C) + Math.min(75000, deduction80D) + hraInterest;
    const oldTaxable = Math.max(0, grossIncome - totalDeductions);
    let oldTax = 0;

    if (oldTaxable <= 250000) {
      oldTax = 0;
    } else if (oldTaxable <= 500000) {
      oldTax = (oldTaxable - 250000) * 0.05;
    } else if (oldTaxable <= 1000000) {
      oldTax = 12500 + (oldTaxable - 500000) * 0.20;
    } else {
      oldTax = 112500 + (oldTaxable - 1000000) * 0.30;
    }

    // Section 87A rebate for Old Regime (income up to 5L = zero tax)
    if (oldTaxable <= 500000) {
      oldTax = 0;
    }
    oldTax = oldTax * 1.04;

    const diff = Math.abs(newTax - oldTax);
    const recommended = newTax <= oldTax ? "New Tax Regime" : "Old Tax Regime";

    return {
      newRegimeTax: Math.round(newTax),
      oldRegimeTax: Math.round(oldTax),
      recommendedRegime: recommended,
      taxSaved: Math.round(diff),
    };
  }, [grossIncome, deduction80C, deduction80D, hraInterest]);

  return (
    <section id="calculators" className="py-16 lg:py-24 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <Badge variant="success" size="md">
            Interactive Tax Tool
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-950 tracking-tight">
            Old vs New Tax Regime Comparator
          </h2>
          <p className="text-base text-charcoal-600">
            Simulate your income tax liability in seconds. See which tax regime saves you more money before filing your ITR with our Chartered Accountants.
          </p>
        </div>

        {/* Calculator Grid */}
        <div className="max-w-5xl mx-auto bg-slate-50/80 rounded-2xl border border-slate-200/90 shadow-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Controls Column */}
          <div className="lg:col-span-7 p-6 sm:p-8 space-y-6 bg-white border-b lg:border-b-0 lg:border-r border-slate-200">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-bold text-navy-950 uppercase tracking-wide">
                  Annual Gross Salary / Professional Income
                </label>
                <span className="text-sm font-extrabold text-navy-900 bg-navy-50 px-2.5 py-1 rounded-md border border-navy-200">
                  {formatINR(grossIncome)}
                </span>
              </div>
              <input
                type="range"
                min={300000}
                max={5000000}
                step={50000}
                value={grossIncome}
                onChange={(e) => setGrossIncome(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-navy-900"
              />
              <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                <span>₹3 Lakhs</span>
                <span>₹25 Lakhs</span>
                <span>₹50 Lakhs</span>
              </div>
            </div>

            {/* Old Regime Deductions Section */}
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-charcoal-800 uppercase tracking-wide">
                  Old Regime Deductions (Optional)
                </span>
                <span className="text-[11px] text-slate-500">Auto-calculated in Old Regime</span>
              </div>

              {/* 80C */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs text-charcoal-700">
                    Section 80C (EPF, PPF, ELSS, Life Insurance)
                  </span>
                  <span className="text-xs font-bold text-charcoal-900">{formatINR(deduction80C)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={150000}
                  step={10000}
                  value={deduction80C}
                  onChange={(e) => setDeduction80C(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-navy-700"
                />
              </div>

              {/* 80D */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs text-charcoal-700">
                    Section 80D (Health Insurance Mediclaim)
                  </span>
                  <span className="text-xs font-bold text-charcoal-900">{formatINR(deduction80D)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={75000}
                  step={5000}
                  value={deduction80D}
                  onChange={(e) => setDeduction80D(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-navy-700"
                />
              </div>

              {/* HRA / Loan Interest */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs text-charcoal-700">
                    HRA Rent Exemption / Home Loan Interest
                  </span>
                  <span className="text-xs font-bold text-charcoal-900">{formatINR(hraInterest)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={300000}
                  step={20000}
                  value={hraInterest}
                  onChange={(e) => setHraInterest(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-navy-700"
                />
              </div>
            </div>
          </div>

          {/* Results Column */}
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between bg-gradient-to-br from-navy-950 via-navy-900 to-navy-900 text-white">
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-navy-800">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Tax Liability Comparison
                </span>
                <span className="text-xs text-brand-green-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  FY 2024-25 Ready
                </span>
              </div>

              {/* Comparison Boxes */}
              <div className="grid grid-cols-2 gap-3">
                {/* New Regime Card */}
                <div
                  className={`p-4 rounded-xl border ${
                    recommendedRegime === "New Tax Regime"
                      ? "bg-navy-800/80 border-brand-green-500 ring-1 ring-brand-green-500"
                      : "bg-navy-900/50 border-navy-800"
                  }`}
                >
                  <span className="text-[11px] text-slate-400 block font-semibold">New Regime</span>
                  <span className="text-xl font-black text-white block mt-1">
                    {formatINR(newRegimeTax)}
                  </span>
                  {recommendedRegime === "New Tax Regime" && (
                    <span className="mt-2 inline-block text-[10px] font-bold text-brand-green-400 bg-brand-green-950/60 px-2 py-0.5 rounded border border-brand-green-800">
                      ★ Recommended
                    </span>
                  )}
                </div>

                {/* Old Regime Card */}
                <div
                  className={`p-4 rounded-xl border ${
                    recommendedRegime === "Old Tax Regime"
                      ? "bg-navy-800/80 border-brand-green-500 ring-1 ring-brand-green-500"
                      : "bg-navy-900/50 border-navy-800"
                  }`}
                >
                  <span className="text-[11px] text-slate-400 block font-semibold">Old Regime</span>
                  <span className="text-xl font-black text-white block mt-1">
                    {formatINR(oldRegimeTax)}
                  </span>
                  {recommendedRegime === "Old Tax Regime" && (
                    <span className="mt-2 inline-block text-[10px] font-bold text-brand-green-400 bg-brand-green-950/60 px-2 py-0.5 rounded border border-brand-green-800">
                      ★ Recommended
                    </span>
                  )}
                </div>
              </div>

              {/* Net Savings Callout */}
              <div className="p-4 rounded-xl bg-brand-green-950/40 border border-brand-green-600/40">
                <div className="flex items-center gap-2 text-brand-green-400 text-xs font-bold uppercase tracking-wider">
                  <TrendingDown className="w-4 h-4" />
                  Estimated Tax Savings
                </div>
                <div className="text-2xl font-black text-white mt-1">
                  {formatINR(taxSaved)}
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  By opting for <strong>{recommendedRegime}</strong>, you reduce your tax outflow legitimately.
                </p>
              </div>
            </div>

            {/* Action */}
            <div className="pt-6 border-t border-navy-800/80 mt-6">
              <Link href="/contact" className="block">
                <Button
                  variant="primary-red"
                  size="lg"
                  className="w-full font-bold shadow-md hover:shadow-xl justify-between"
                >
                  <span>File with Certified CA</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <span className="block text-[11px] text-slate-400 text-center mt-2">
                Includes Form 16 & AIS cross-verification by practicing CA.
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
