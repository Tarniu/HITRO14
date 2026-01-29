import { BookOpen, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import { FlowDocumentation } from './FlowDocumentation';
import { OrderLogicDocumentation } from './OrderLogicDocumentation';
import { SchedulingLogicDocumentation } from './SchedulingLogicDocumentation';
import { DataModelEvolution } from './DataModelEvolution';
import { ProcessFlowDiagram } from './ProcessFlowDiagram';

export function DocumentationHub() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 text-white">
        <div className="flex items-center gap-3 mb-4">
          <BookOpen className="w-10 h-10" />
          <h2 className="text-3xl">System Documentation</h2>
        </div>
        <p className="text-blue-100 text-lg">
          Complete technical documentation for the Hitro platform - order management, scheduling logic, and data models
        </p>
      </div>

      {/* Status Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg p-6 border-2 border-green-200">
          <div className="flex items-center gap-3 mb-3">
            <CheckCircle className="w-6 h-6 text-green-600" />
            <h3 className="text-lg text-gray-900">Fixed</h3>
          </div>
          <p className="text-sm text-gray-600 mb-2">Order Persistence Issue</p>
          <p className="text-xs text-gray-500">
            ✅ Global OrderContext implemented<br />
            ✅ Orders persist across views<br />
            ✅ CLIENT ↔ ADMIN sync working
          </p>
        </div>

        <div className="bg-white rounded-lg p-6 border-2 border-yellow-200">
          <div className="flex items-center gap-3 mb-3">
            <Clock className="w-6 h-6 text-yellow-600" />
            <h3 className="text-lg text-gray-900">In Progress</h3>
          </div>
          <p className="text-sm text-gray-600 mb-2">Multi-Day Scheduling</p>
          <p className="text-xs text-gray-500">
            ⏳ Advanced time planning<br />
            ⏳ Task validation<br />
            ⏳ Timeline visualization
          </p>
        </div>

        <div className="bg-white rounded-lg p-6 border-2 border-blue-200">
          <div className="flex items-center gap-3 mb-3">
            <BookOpen className="w-6 h-6 text-blue-600" />
            <h3 className="text-lg text-gray-900">Documentation</h3>
          </div>
          <p className="text-sm text-gray-600 mb-2">Complete System Docs</p>
          <p className="text-xs text-gray-500">
            📊 Flow diagrams<br />
            📋 Business logic<br />
            🗄️ Data models
          </p>
        </div>
      </div>

      {/* Process Flow Diagram */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <ProcessFlowDiagram />
      </div>

      {/* Order Logic Documentation */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <OrderLogicDocumentation />
      </div>

      {/* Scheduling Logic */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <SchedulingLogicDocumentation />
      </div>

      {/* Data Model Evolution */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <DataModelEvolution />
      </div>

      {/* Flow Documentation */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <FlowDocumentation />
      </div>
    </div>
  );
}