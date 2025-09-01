
"use client";

import * as React from "react";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, LogIn, UserX, Trash2 } from "lucide-react";
import { Logo } from "@/components/icons";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { performFullReset } from "@/db/db";

const RESET_FLAG_KEY = 'perform_db_reset';


export default function LoginPage() {
  const { user, register, login, isLoading: isAuthLoading, isAuthenticated, needsRegistration, switchUserAccount } = useAuth();
  const { toast } = useToast();
  
  const [name, setName] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [isSwitchUserAlertOpen, setIsSwitchUserAlertOpen] = React.useState(false);
  
  // State to manage the reset flow
  const [isResetting, setIsResetting] = React.useState(false);

  React.useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const shouldReset = urlParams.get('reset') === 'true' || 
                       sessionStorage.getItem(RESET_FLAG_KEY) === 'true';

    if (shouldReset) {
      const doReset = async () => {
        setIsResetting(true);
        try {
          await performFullReset();
          
          toast({
            title: "Limpeza Concluída",
            description: "Todos os dados foram removidos com sucesso.",
          });
          
          // Limpa parâmetros da URL e recarrega
          window.history.replaceState({}, '', '/login');
          window.location.reload();
          
        } catch (error) {
          toast({
            variant: "destructive",
            title: "Erro na Limpeza",
            description: "Não foi possível limpar os dados. Tente novamente.",
          });
        } finally {
          setIsResetting(false);
          sessionStorage.removeItem(RESET_FLAG_KEY);
        }
      };

      doReset();
    }
  }, [toast]);


  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast({
        variant: "destructive",
        title: "Erro de Cadastro",
        description: "As senhas não coincidem. Por favor, tente novamente.",
      });
      return;
    }
    await register(name, password);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    await login(password);
  };
  
  const handleSwitchUserConfirm = () => {
    setIsSwitchUserAlertOpen(false);
    // Execute the account switch logic after the dialog has had time to close
    setTimeout(() => {
      switchUserAccount();
    }, 150); // 150ms delay for the closing animation
  }
  
  const isLoading = isAuthLoading || isResetting;

  if (isResetting) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center gap-4">
        <Trash2 className="h-12 w-12 animate-bounce text-destructive" />
        <h1 className="text-2xl font-bold">Limpando dados...</h1>
        <p className="text-muted-foreground">Por favor, aguarde. Isso pode levar alguns instantes.</p>
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  // Se estiver carregando ou já autenticado, mostra o loader para aguardar o redirecionamento.
  if (isLoading || isAuthenticated) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
    <main className="flex min-h-screen w-full items-center justify-center bg-muted p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
            <div className="flex justify-center items-center gap-2 mb-4">
                <Logo className="h-10 w-10 text-primary" />
                <CardTitle className="text-2xl">ScanPatrimônio</CardTitle>
            </div>
          <CardDescription>
            {needsRegistration
              ? "Bem-vindo! Crie sua conta para começar."
              : `Bem-vindo de volta, ${user?.name || 'usuário'}!`}
          </CardDescription>
        </CardHeader>
        <form onSubmit={needsRegistration ? handleRegister : handleLogin}>
          <CardContent className="space-y-4">
            {needsRegistration && (
              <div className="space-y-2">
                <Label htmlFor="name">Nome</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Seu nome de usuário"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {needsRegistration && (
              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirmar Senha</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            )}
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button className="w-full" type="submit" disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <LogIn className="mr-2 h-4 w-4" />
              )}
              {needsRegistration ? "Cadastrar e Entrar" : "Entrar"}
            </Button>
            
            {!needsRegistration && (
                <Button variant="link" size="sm" type="button" className="text-muted-foreground" onClick={() => setIsSwitchUserAlertOpen(true)}>
                    <UserX className="mr-2 h-4 w-4" />
                    Entrar com outra conta
                </Button>
            )}
          </CardFooter>
        </form>
      </Card>
    </main>

    <AlertDialog open={isSwitchUserAlertOpen} onOpenChange={setIsSwitchUserAlertOpen}>
        <AlertDialogContent>
        <AlertDialogHeader>
            <AlertDialogTitle>Trocar de Conta?</AlertDialogTitle>
            <AlertDialogDescription>
            Isso irá remover o usuário atual deste dispositivo e permitirá que um novo usuário se cadastre. 
            Os dados de patrimônio existentes NÃO serão apagados. Deseja continuar?
            </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleSwitchUserConfirm} className="bg-destructive hover:bg-destructive/90">
                Sim, Trocar de Conta
            </AlertDialogAction>
        </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    </>
  );
}
