import { Button } from "@components/ui/Button";

import { Construction, Wrench } from "lucide-react";



export function Visualization() {

  return (

    <div className="space-y-6">

      <div className="flex items-center justify-between">

        <div>

          <h1 className="text-2xl font-bold text-text-primary">Visualization</h1>

          <p className="text-text-secondary mt-1">Visualization page - under construction</p>

        </div>

        <Button variant="outline" disabled>

          <Wrench className="w-4 h-4 mr-2" />

          In Development

        </Button>

      </div>



      <div className="card card-padded text-center py-12">

        <Construction className="w-12 h-12 text-text-tertiary mx-auto mb-4" />

        <h3 className="text-lg font-semibold text-text-primary mb-2">Visualization Coming Soon</h3>

        <p className="text-text-secondary">This feature is currently being developed.</p>

      </div>

    </div>

  );

}

