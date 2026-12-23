import { useQuery } from '@tanstack/react-query';
import { homeIcon } from '@/lib/homeIcons';
import { DEFAULT_WHY_CHOOSE } from '@/lib/whyChoose';
import { queries } from '@/queries';

/** "Why Choose" section, edited in Dashboard → Site Settings → Why Choose Us. */
export function ValueProps() {
  const { data: content = DEFAULT_WHY_CHOOSE } = useQuery(queries.whyChoose());
  if (!content.enabled) return null;

  return (
    <section className="py-20 bg-foreground text-background">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-16">
          {content.eyebrow && (
            <span className="text-primary font-medium text-sm uppercase tracking-wider">{content.eyebrow}</span>
          )}
          {content.title && <h2 className="font-display text-3xl md:text-4xl font-bold mt-3">{content.title}</h2>}
          {content.text && <p className="text-background/70 mt-4">{content.text}</p>}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {content.items.map((item, index) => {
            const Icon = homeIcon(item.icon);
            return (
              <div
                key={index}
                className="group p-6 rounded-2xl bg-background/5 border border-background/10 hover:bg-background/10 transition-all duration-300 opacity-0 animate-fade-in-up"
                style={{ animationDelay: `${index * 100}ms`, animationFillMode: 'forwards' }}
              >
                <div className="w-14 h-14 bg-primary/20 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <Icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-display font-bold text-xl mb-3">{item.title}</h3>
                <p className="text-background/70">{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
