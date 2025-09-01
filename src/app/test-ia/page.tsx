'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { removeBackground } from '@/ai/flows/test-background-removal-flow';
import Image from 'next/image';
import { Loader2, Sparkles } from 'lucide-react';

export default function TestIaPage() {
  const { toast } = useToast();
  const [originalImage, setOriginalImage] = React.useState<string | null>(null);
  const [resultImage, setResultImage] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        setOriginalImage(e.target?.result as string);
        setResultImage(null); // Clear previous result
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveBackground = async () => {
    if (!originalImage) {
      toast({
        variant: 'destructive',
        title: 'Nenhuma Imagem',
        description: 'Por favor, carregue uma imagem primeiro.',
      });
      return;
    }

    setIsLoading(true);
    setResultImage(null);
    toast({
      title: 'Processando com IA...',
      description: 'Aguarde, a remoção do fundo pode levar alguns segundos.',
    });

    try {
      const result = await removeBackground({ photoDataUri: originalImage });
      setResultImage(result.photoDataUri);
      toast({
        title: 'Sucesso!',
        description: 'O fundo da imagem foi removido.',
      });
    } catch (error: any) {
      console.error('AI Error:', error);
      toast({
        variant: 'destructive',
        title: 'Erro da IA',
        description: error.message || 'Não foi possível processar a imagem.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-muted p-4 sm:p-6 md:p-8">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Teste de Remoção de Fundo com IA</CardTitle>
          <CardDescription>
            Faça o upload de uma imagem e clique no botão para testar a remoção de fundo.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="picture">Carregar Imagem</Label>
            <Input id="picture" type="file" accept="image/*" onChange={handleFileChange} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Original</Label>
              <div className="aspect-video w-full rounded-md border bg-slate-100 flex items-center justify-center overflow-hidden">
                {originalImage ? (
                  <Image src={originalImage} alt="Original" width={400} height={300} className="object-contain h-full w-full" />
                ) : (
                  <span className="text-sm text-muted-foreground">Aguardando imagem</span>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Resultado da IA</Label>
              <div className="aspect-video w-full rounded-md border bg-slate-100 flex items-center justify-center overflow-hidden">
                {isLoading && (
                   <div className="flex flex-col items-center justify-center text-muted-foreground">
                    <Loader2 className="h-10 w-10 animate-spin" />
                    <p className="mt-2 text-sm">Processando...</p>
                   </div>
                )}
                {!isLoading && resultImage && (
                  <Image src={resultImage} alt="Resultado" width={400} height={300} className="object-contain h-full w-full" />
                )}
                 {!isLoading && !resultImage && (
                    <span className="text-sm text-muted-foreground">Aguardando processamento</span>
                 )}
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={handleRemoveBackground} disabled={!originalImage || isLoading} className="w-full">
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            Remover Fundo
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
