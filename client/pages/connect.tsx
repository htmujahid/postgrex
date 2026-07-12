import { useNavigate } from "react-router"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { connect } from "@/data/connection"
import { ApiError } from "@/lib/api"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"

export default function ConnectPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const connectMutation = useMutation({
    mutationFn: connect,
    onSuccess: () => {
      queryClient.clear()
      navigate("/")
    },
  })

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    connectMutation.mutate({
      host: String(form.get("host") ?? ""),
      port: String(form.get("port") ?? ""),
      database: String(form.get("database") ?? ""),
      user: String(form.get("user") ?? ""),
      password: String(form.get("password") ?? ""),
    })
  }

  const error = connectMutation.error
  const errorMessage =
    error instanceof ApiError ? (error.detail ?? error.message) : error?.message

  return (
    <div className="flex min-h-svh items-center justify-center p-6">
      <Card className="w-full max-w-sm">
        <form onSubmit={onSubmit}>
          <CardHeader>
            <CardTitle>Connect to PostgreSQL</CardTitle>
            <CardDescription>
              Enter the connection details for your server.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 py-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2 grid gap-2">
                <Label htmlFor="host">Host</Label>
                <Input id="host" name="host" defaultValue="localhost" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="port">Port</Label>
                <Input id="port" name="port" defaultValue="5432" />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="database">Database</Label>
              <Input id="database" name="database" defaultValue="postgres" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="user">User</Label>
              <Input id="user" name="user" defaultValue="postgres" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" />
            </div>
            {errorMessage && (
              <p className="text-sm break-words text-destructive">
                {errorMessage}
              </p>
            )}
          </CardContent>
          <CardFooter>
            <Button
              className="w-full"
              type="submit"
              disabled={connectMutation.isPending}
            >
              {connectMutation.isPending && <Spinner />}
              {connectMutation.isPending ? "Connecting…" : "Connect"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
