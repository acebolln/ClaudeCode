import React, { useState } from 'react';
import type { CalculationResults, FinancingResults } from '../../../types';
import { Card } from '../../ui/Card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { TrendingUp, Zap, Home, Leaf } from 'lucide-react';

interface ResultsPanelProps {
  results: CalculationResults;
  financingResults: FinancingResults | null;
}

export const ResultsPanel: React.FC<ResultsPanelProps> = ({ results }) => {
  const [showDetailTable, setShowDetailTable] = useState(false);

  const formatEuro = (value: number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatNumber = (value: number, decimals: number = 1) => {
    return new Intl.NumberFormat('de-DE', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value);
  };

  // Prepare chart data
  const chartData = results.jahresuebersicht.map((jahr) => ({
    jahr: jahr.jahr,
    kumuliert: Math.round(jahr.kumuliertCashflow),
  }));

  return (
    <div className="space-y-6">
      {/* Main KPIs */}
      <Card title="Hauptkennzahlen">
        <div className="space-y-4">
          {/* Amortisationszeit */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Amortisationszeit</span>
              <span className="text-2xl font-bold text-solar-yellow">
                {formatNumber(results.amortisationszeit, 1)} Jahre
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-solar-yellow h-2 rounded-full transition-all"
                style={{
                  width: `${Math.min((results.amortisationszeit / 25) * 100, 100)}%`,
                }}
              />
            </div>
          </div>

          {/* NPV & IRR */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-emerald-50 rounded-lg">
              <div className="flex items-center space-x-2 mb-1">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-medium text-emerald-600">Kapitalwert (NPV)</span>
              </div>
              <span className={`text-lg font-bold ${results.npv >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {formatEuro(results.npv)}
              </span>
            </div>

            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center space-x-2 mb-1">
                <TrendingUp className="w-4 h-4 text-blue-600" />
                <span className="text-xs font-medium text-blue-600">Interner Zinsfuß (IRR)</span>
              </div>
              <span className="text-lg font-bold text-blue-600">
                {formatNumber(results.irr, 1)}%
              </span>
            </div>
          </div>

          {/* System Info */}
          <div className="pt-4 border-t border-gray-200">
            <div className="text-sm text-gray-600">
              <p>
                <strong>Anlagengröße:</strong> {formatNumber(results.kWp, 2)} kWp
              </p>
              <p>
                <strong>Spezifischer Ertrag:</strong> {formatNumber(results.spezifischerErtrag, 0)} kWh/kWp
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Secondary KPIs */}
      <Card title="Weitere Kennzahlen">
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-start space-x-3">
            <Zap className="w-5 h-5 text-solar-yellow mt-0.5" />
            <div>
              <p className="text-xs text-gray-500">Eigenverbrauchsquote</p>
              <p className="text-lg font-semibold text-gray-900">
                {formatNumber(results.eigenverbrauchsquote, 1)}%
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <Home className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <p className="text-xs text-gray-500">Autarkiegrad</p>
              <p className="text-lg font-semibold text-gray-900">
                {formatNumber(results.autarkiegrad, 1)}%
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <TrendingUp className="w-5 h-5 text-emerald-600 mt-0.5" />
            <div>
              <p className="text-xs text-gray-500">Ø Ersparnis/Jahr</p>
              <p className="text-lg font-semibold text-gray-900">
                {formatEuro(results.durchschnittErsparnis)}
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <Leaf className="w-5 h-5 text-green-600 mt-0.5" />
            <div>
              <p className="text-xs text-gray-500">CO₂-Einsparung (25 J.)</p>
              <p className="text-lg font-semibold text-gray-900">
                {formatNumber(results.co2Einsparung, 1)} t
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Break-Even Chart */}
      <Card title="Amortisationsverlauf">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="jahr"
              label={{ value: 'Jahre', position: 'insideBottom', offset: -5 }}
            />
            <YAxis
              label={{ value: 'Kumulierter Cashflow (€)', angle: -90, position: 'insideLeft' }}
            />
            <Tooltip
              formatter={(value: number) => formatEuro(value)}
              labelFormatter={(label) => `Jahr ${label}`}
            />
            <ReferenceLine y={0} stroke="#666" strokeDasharray="3 3" />
            <Line
              type="monotone"
              dataKey="kumuliert"
              stroke="#F59E0B"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      {/* Yearly Details Table */}
      <Card title="Jahresübersicht">
        <button
          onClick={() => setShowDetailTable(!showDetailTable)}
          className="text-sm text-solar-yellow hover:text-amber-600 font-medium mb-4"
        >
          {showDetailTable ? '▼ Details ausblenden' : '▶ Details anzeigen'}
        </button>

        {showDetailTable && (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left">Jahr</th>
                  <th className="px-3 py-2 text-right">PV kWh</th>
                  <th className="px-3 py-2 text-right">Eigenverbr.</th>
                  <th className="px-3 py-2 text-right">Ersparnis</th>
                  <th className="px-3 py-2 text-right">Cashflow</th>
                  <th className="px-3 py-2 text-right">Kum. CF</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {results.jahresuebersicht.slice(0, 26).map((jahr) => (
                  <tr key={jahr.jahr} className={jahr.jahr === 0 ? 'bg-gray-50' : ''}>
                    <td className="px-3 py-2">{jahr.jahr}</td>
                    <td className="px-3 py-2 text-right">{formatNumber(jahr.pvKwh, 0)}</td>
                    <td className="px-3 py-2 text-right">{formatNumber(jahr.eigenverbrauchKwh, 0)}</td>
                    <td className="px-3 py-2 text-right">{formatEuro(jahr.ersparnis)}</td>
                    <td className="px-3 py-2 text-right">{formatEuro(jahr.cashflow)}</td>
                    <td
                      className={`px-3 py-2 text-right font-medium ${
                        jahr.kumuliertCashflow >= 0 ? 'text-emerald-600' : 'text-red-600'
                      }`}
                    >
                      {formatEuro(jahr.kumuliertCashflow)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};
