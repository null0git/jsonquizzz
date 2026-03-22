import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Star } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export function RatingDialog() {
  const [avgRating, setAvgRating] = useState<number | null>(null);
  const [totalRatings, setTotalRatings] = useState(0);

  const fetchAverage = async () => {
    const { data } = await (supabase as any).from('ratings_public').select('rating');
    if (data && data.length > 0) {
      const sum = data.reduce((acc: number, r: any) => acc + r.rating, 0);
      setAvgRating(Math.round((sum / data.length) * 10) / 10);
      setTotalRatings(data.length);
    }
  };

  useEffect(() => {
    fetchAverage();
    const handler = () => fetchAverage();
    window.addEventListener('rating-submitted', handler);
    return () => window.removeEventListener('rating-submitted', handler);
  }, []);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!name.trim() || !email.trim() || rating === 0) {
      toast({ title: 'Please fill in all required fields', variant: 'destructive' });
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      toast({ title: 'Please enter a valid email', variant: 'destructive' });
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.from('ratings').insert({
      student_name: name.trim().slice(0, 100),
      email: email.trim().slice(0, 255),
      rating,
      feedback: feedback.trim().slice(0, 1000) || null,
    });
    setSubmitting(false);

    if (error) {
      toast({ title: 'Failed to submit rating', variant: 'destructive' });
      return;
    }

    toast({ title: 'Thank you for your rating! ⭐' });
    setName('');
    setEmail('');
    setRating(0);
    setFeedback('');
    setOpen(false);
    window.dispatchEvent(new Event('rating-submitted'));
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="rounded-full h-8 sm:h-9 gap-1.5 px-2 sm:px-3" title="Rate Us">
          <Star className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-500 fill-yellow-500" />
          {avgRating !== null && (
            <span className="text-xs sm:text-sm font-medium text-foreground">
              {avgRating} <span className="text-muted-foreground">({totalRatings})</span>
            </span>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center text-lg">Rate Your Experience</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label>Name *</Label>
            <Input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} />
          </div>
          <div className="space-y-1.5">
            <Label>Email *</Label>
            <Input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} />
          </div>
          <div className="space-y-1.5">
            <Label>Rating *</Label>
            <div className="flex gap-1 justify-center py-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="transition-transform hover:scale-110 p-1"
                >
                  <Star
                    className={`h-8 w-8 transition-colors ${
                      star <= (hoveredRating || rating)
                        ? 'text-yellow-400 fill-yellow-400'
                        : 'text-muted-foreground'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Feedback</Label>
            <Textarea placeholder="Share your thoughts..." value={feedback} onChange={(e) => setFeedback(e.target.value)} maxLength={1000} rows={3} />
          </div>
          <Button onClick={handleSubmit} disabled={submitting} className="w-full">
            {submitting ? 'Submitting...' : 'Submit Rating'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
