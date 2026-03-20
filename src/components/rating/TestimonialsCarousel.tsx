import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Star } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface Rating {
  id: string;
  student_name: string;
  email: string;
  rating: number;
  feedback: string | null;
  created_at: string;
}

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!domain) return '***@***';
  const maskedLocal =
    local.length <= 2
      ? '*'.repeat(local.length)
      : local[0] + '*'.repeat(Math.max(local.length - 2, 1)) + local[local.length - 1];
  const domParts = domain.split('.');
  const maskedDomain =
    domParts[0].length <= 2
      ? '*'.repeat(domParts[0].length)
      : domParts[0][0] + '*'.repeat(domParts[0].length - 2) + domParts[0][domParts[0].length - 1];
  return `${maskedLocal}@${maskedDomain}.${domParts.slice(1).join('.')}`;
}

export function TestimonialsCarousel() {
  const [ratings, setRatings] = useState<Rating[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number>();
  const [isHovered, setIsHovered] = useState(false);

  const fetchRatings = async () => {
    const { data } = await supabase
      .from('ratings')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    if (data) setRatings(data as Rating[]);
  };

  useEffect(() => {
    fetchRatings();
    const handler = () => fetchRatings();
    window.addEventListener('rating-submitted', handler);
    return () => window.removeEventListener('rating-submitted', handler);
  }, []);

  // Auto-scroll animation
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || ratings.length === 0) return;

    let scrollPos = 0;
    const speed = 0.5;

    const animate = () => {
      if (!isHovered && el) {
        scrollPos += speed;
        if (scrollPos >= el.scrollWidth - el.clientWidth) {
          scrollPos = 0;
        }
        el.scrollLeft = scrollPos;
      }
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [ratings, isHovered]);

  if (ratings.length === 0) return null;

  return (
    <div className="w-full py-8 sm:py-12">
      <Link to="/ratings-analytics" className="block hover:opacity-80 transition-opacity">
        <h2 className="text-xl sm:text-2xl font-bold text-center mb-6 text-foreground cursor-pointer">
          What Students Say ⭐
        </h2>
      </Link>
      <div
        ref={scrollRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onTouchStart={() => setIsHovered(true)}
        onTouchEnd={() => setTimeout(() => setIsHovered(false), 3000)}
        className="flex gap-4 overflow-x-auto scrollbar-hide px-4 pb-4 snap-x snap-mandatory"
        style={{ scrollBehavior: isHovered ? 'smooth' : 'auto' }}
      >
        {ratings.map((r) => (
          <Card
            key={r.id}
            className="min-w-[260px] max-w-[300px] flex-shrink-0 snap-start bg-card border"
          >
            <CardContent className="p-4 space-y-3">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-4 w-4 ${
                      s <= r.rating ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground'
                    }`}
                  />
                ))}
              </div>
              {r.feedback && (
                <p className="text-sm text-foreground line-clamp-3">"{r.feedback}"</p>
              )}
              <div>
                <p className="text-sm font-medium text-foreground">{r.student_name}</p>
                <p className="text-xs text-muted-foreground">{maskEmail(r.email)}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
