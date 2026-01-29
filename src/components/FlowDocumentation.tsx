import { FlowDiagram } from './FlowDiagram';
import { ErrorHandlingReference } from './ErrorHandlingReference';
import { ObjectDefinitions } from './ObjectDefinitions';
import { AdminPanelViews } from './AdminPanelViews';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Workflow, AlertTriangle, Database, LayoutDashboard } from 'lucide-react';

export function FlowDocumentation() {
  return (
    <div>
      <div className="mb-6">
        <h3 className="text-lg text-gray-900 mb-2 flex items-center gap-2">
          <Workflow className="w-5 h-5 text-red-600" />
          System Flow Documentation
        </h3>
        <p className="text-gray-600">
          Kompleksowy diagram logiki systemu auto-bookingu i zarządzania zamówieniami
        </p>
      </div>

      <Tabs defaultValue="flow" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="flow" className="flex items-center gap-2">
            <Workflow className="w-4 h-4" />
            Main Flow
          </TabsTrigger>
          <TabsTrigger value="errors" className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Error Handling
          </TabsTrigger>
          <TabsTrigger value="objects" className="flex items-center gap-2">
            <Database className="w-4 h-4" />
            Object Definitions
          </TabsTrigger>
          <TabsTrigger value="views" className="flex items-center gap-2">
            <LayoutDashboard className="w-4 h-4" />
            Panel Views
          </TabsTrigger>
        </TabsList>

        <TabsContent value="flow">
          <FlowDiagram />
        </TabsContent>

        <TabsContent value="errors">
          <ErrorHandlingReference />
        </TabsContent>

        <TabsContent value="objects">
          <ObjectDefinitions />
        </TabsContent>

        <TabsContent value="views">
          <AdminPanelViews />
        </TabsContent>
      </Tabs>
    </div>
  );
}
