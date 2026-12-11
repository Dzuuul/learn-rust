"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveLeaderboardProfile } from "../actions";

type Props = { nickname: string; visible: boolean };

/** Persetujuan tampil di papan peringkat. Tidak diisi otomatis dari nama akun. */
export function ProfileForm(initial: Props) {
  const [nickname, setNickname] = useState(initial.nickname);
  const [visible, setVisible] = useState(initial.visible);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await saveLeaderboardProfile({ nickname, visible });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setNickname(result.data.nickname);
      toast.success(
        result.data.visible
          ? "Kamu sekarang tampil di papan peringkat."
          : "Tersimpan. Kamu tidak tampil di papan peringkat.",
      );
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-2xl border-2 border-foreground/15 p-6">
      <h2 className="font-display text-2xl font-extrabold">Tampil di papan peringkat</h2>
      <p className="text-sm text-muted-foreground">
        Orang lain hanya melihat nama panggilan, rank, dan XP. Nama akun dan emailmu tidak
        ditampilkan.
      </p>
      <div className="space-y-1.5">
        <Label htmlFor="nama-panggilan">Nama panggilan</Label>
        <Input
          id="nama-panggilan"
          value={nickname}
          onChange={(event) => setNickname(event.target.value)}
          minLength={3}
          maxLength={24}
          required
          autoComplete="nickname"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "nama-panggilan-error" : undefined}
        />
      </div>
      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          className="mt-1 accent-primary"
          checked={visible}
          onChange={(event) => setVisible(event.target.checked)}
        />
        Saya setuju tampil di papan peringkat dengan nama panggilan ini.
      </label>
      {error && (
        <p id="nama-panggilan-error" role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "Menyimpan…" : "Simpan"}
      </Button>
    </form>
  );
}
