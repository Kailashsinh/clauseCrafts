import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Volume2, Play, Pause, Square, Settings2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface VoiceReaderProps {
  text: string;
  documentName: string;
}

type PlaybackState = 'idle' | 'playing' | 'paused';

export const VoiceReader = ({ text, documentName }: VoiceReaderProps) => {
  const [state, setState] = useState<PlaybackState>('idle');
  const [rate, setRate] = useState(1);
  const [utterance, setUtterance] = useState<SpeechSynthesisUtterance | null>(null);
  const [isSupported, setIsSupported] = useState(true);

  useEffect(() => {
    if (!('speechSynthesis' in window)) {
      setIsSupported(false);
      return;
    }

    const newUtterance = new SpeechSynthesisUtterance();
    newUtterance.lang = 'en-US';
    newUtterance.rate = rate;
    
    // Clean text for reading
    const cleanText = text
      .replace(/^#+\s*/gm, '') // Remove markdown headers
      .replace(/\*\*/g, '') // Remove bold markers
      .replace(/\*/g, '') // Remove italic markers
      .replace(/---/g, '') // Remove horizontal rules
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Remove links, keep text
      .trim();
    
    newUtterance.text = `${documentName}. ${cleanText}`;
    
    newUtterance.onend = () => {
      setState('idle');
    };

    newUtterance.onerror = (e) => {
      console.error('Speech synthesis error:', e);
      setState('idle');
      toast({
        title: 'Voice Reading Error',
        description: 'Unable to read the document. Please try again.',
        variant: 'destructive',
      });
    };

    setUtterance(newUtterance);

    return () => {
      window.speechSynthesis.cancel();
    };
  }, [text, documentName, rate]);

  const handlePlay = useCallback(() => {
    if (!utterance || !isSupported) return;

    if (state === 'paused') {
      window.speechSynthesis.resume();
      setState('playing');
    } else {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
      setState('playing');
      toast({
        title: 'Reading Started',
        description: `Reading ${documentName} aloud.`,
      });
    }
  }, [utterance, state, documentName, isSupported]);

  const handlePause = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.pause();
    setState('paused');
  }, [isSupported]);

  const handleStop = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    setState('idle');
  }, [isSupported]);

  const handleRateChange = useCallback((value: number[]) => {
    setRate(value[0]);
    if (utterance) {
      utterance.rate = value[0];
    }
  }, [utterance]);

  if (!isSupported) {
    return null;
  }

  return (
    <div className="flex items-center gap-2">
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <Volume2 className="w-4 h-4" />
            Read Aloud
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-72" align="end">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium">Voice Reader</h4>
              <div className="flex items-center gap-1">
                {state === 'playing' ? (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8"
                    onClick={handlePause}
                  >
                    <Pause className="w-4 h-4" />
                  </Button>
                ) : (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8"
                    onClick={handlePlay}
                  >
                    <Play className="w-4 h-4" />
                  </Button>
                )}
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8"
                  onClick={handleStop}
                  disabled={state === 'idle'}
                >
                  <Square className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Status */}
            <div className="text-center py-2">
              <span className={`text-sm capitalize ${
                state === 'playing' 
                  ? 'text-primary' 
                  : state === 'paused' 
                  ? 'text-accent' 
                  : 'text-muted-foreground'
              }`}>
                {state === 'idle' ? 'Ready' : state}
              </span>
            </div>

            {/* Speed Control */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Settings2 className="w-3 h-3" />
                  Speed
                </span>
                <span className="text-xs font-medium">{rate}x</span>
              </div>
              <Slider
                value={[rate]}
                min={0.5}
                max={2}
                step={0.25}
                onValueChange={handleRateChange}
                className="w-full"
              />
            </div>

            <p className="text-xs text-muted-foreground">
              Uses your browser's built-in text-to-speech. No data is sent externally.
            </p>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};
