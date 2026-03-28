"use client";

import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";

import { client } from "./index";

function CustomReport() {
  const handleError = () => {
    try {
      throw new Error("test custom report");
    } catch (error: any) {
      const event = client.createEvent({
        category: "error",
        type: "message",
        detail: {
          message: error.message,
          stack: error.stack,
        },
      });
      client?.notify(event);
    }
  };
  return (
    <Card>
      <CardHeader>
        <CardTitle>CustomReport</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex">
          <Button onClick={() => handleError()}>custom report</Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default CustomReport;
