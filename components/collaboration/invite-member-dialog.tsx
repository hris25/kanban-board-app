"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Users, Mail, X } from "lucide-react"
import { useAppStore } from "@/lib/store"
import type { User } from "@/lib/types"

interface InviteMemberDialogProps {
  children: React.ReactNode
}

export function InviteMemberDialog({ children }: InviteMemberDialogProps) {
  const { state, dispatch } = useAppStore()
  const { currentBoard } = state

  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState("")
  const [role, setRole] = useState<User["role"]>("member")
  const [invitedEmails, setInvitedEmails] = useState<string[]>([])

  const handleAddEmail = () => {
    if (email && !invitedEmails.includes(email)) {
      setInvitedEmails([...invitedEmails, email])
      setEmail("")
    }
  }

  const handleRemoveEmail = (emailToRemove: string) => {
    setInvitedEmails(invitedEmails.filter((e) => e !== emailToRemove))
  }

  const handleSendInvites = () => {
    // TODO: Implement actual invite functionality
    console.log("Sending invites to:", invitedEmails, "with role:", role)

    // For demo purposes, show success message
    alert(`Invitations sent to ${invitedEmails.length} email(s)`)

    // Reset form
    setInvitedEmails([])
    setEmail("")
    setRole("member")
    setOpen(false)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      handleAddEmail()
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Inviter des membres de l'équipe
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Adresse email</Label>
            <div className="flex gap-2">
              <Input
                id="email"
                type="email"
                placeholder="collegue@entreprise.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyPress={handleKeyPress}
              />
              <Button onClick={handleAddEmail} disabled={!email}>
                Ajouter
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Rôle</Label>
            <Select value={role} onValueChange={(value: User["role"]) => setRole(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="viewer">Observateur - Peut voir les tâches</SelectItem>
                <SelectItem value="member">Membre - Peut modifier les tâches</SelectItem>
                <SelectItem value="admin">Admin - Accès complet</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {invitedEmails.length > 0 && (
            <div className="space-y-2">
              <Label>Invitations en attente</Label>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {invitedEmails.map((inviteEmail) => (
                  <div key={inviteEmail} className="flex items-center justify-between p-2 bg-muted rounded">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{inviteEmail}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0"
                      onClick={() => handleRemoveEmail(inviteEmail)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleSendInvites} disabled={invitedEmails.length === 0}>
              Envoyer les invitations ({invitedEmails.length})
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
