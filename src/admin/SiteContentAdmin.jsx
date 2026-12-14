import { useState } from 'react';
import { useStore } from '../context/FirebaseStoreContext';
import { Plus, Trash2 } from '../components/Icons';
import homeSlides from '../data/homeSlides';
import { notify } from '../utils/notify';
import { Loader2 } from '../components/Icons';

const defaults = {
  heroEyebrow: 'THE NEW SEASON EDIT · 2026',
  heroTitle: 'Crafted for\nEvery Step.',
  heroDescription:
    'Discover handcrafted leather footwear, thoughtfully designed in Pakistan for everyday distinction and the moments that matter.',
  aboutTitle: 'Three Generations of Master Craft.',
  aboutDescription:
    'Rooted in heritage and shaped by skilled hands, Gul Muhammad creates considered footwear with lasting comfort, character and purpose.',
  aboutStory:
    'Since 1968, our family has believed that a good pair of shoes should feel right from the first step and keep earning its place for years. We bring together carefully selected materials, practical comfort and thoughtful finishing for men, women and children across Pakistan.',
  announcement: 'Complimentary delivery on selected orders across Pakistan',
  contactPhone: '',
  contactEmail: 'shoemakers@gulmuhammad.pk',
  policies: [
    {
      title: '7-Day Returns & Exchanges',
      detail:
        'You may request a return or exchange within 7 days of receiving your order. Items must be unworn, unused and returned with their original packaging and tags. Contact our support team with your order number before sending anything back. The team will confirm eligibility and the return instructions.',
    },
    {
      title: 'Delivery Across Pakistan',
      detail:
        'We deliver to serviceable addresses across Pakistan. Orders are reviewed and confirmed by our team before dispatch. Delivery estimates and any applicable charges are shared during order confirmation. Please provide a complete address, active phone number and postal code to avoid delays.',
    },
    {
      title: 'Order Confirmation & Changes',
      detail:
        'After placing an order, our team may contact you to confirm product sizes, address and payment preference. If you need to change or cancel an order, contact us as soon as possible. Changes may not be possible after dispatch.',
    },
    {
      title: 'Payments',
      detail:
        'Available payment methods are shown at checkout. Cash on Delivery, where offered, is payable when the parcel arrives. For advance payments, follow only payment instructions confirmed by our official team.',
    },
    {
      title: 'Product Size & Fit',
      detail:
        'Review the available size options before ordering. If you are unsure about sizing, contact our team before checkout. Fit can vary slightly by style and construction.',
    },
    {
      title: 'Product Care & Condition',
      detail:
        'Leather and other natural materials may show subtle variations in grain, tone and finish. Keep footwear clean and dry, allow it to rest between wears and use suitable care products.',
    },
    {
      title: 'Support & Complaints',
      detail:
        'For delivery questions, product concerns, returns or complaints, contact us through the Contact page and include your order number. Our team will review the request and respond with next steps.',
    },
  ],
};

export default function SiteContentAdmin() {
  const { db, saveSiteContent, saveHeroSlides } = useStore();
  const content = db.siteContent || defaults;
  const [draft, setDraft] = useState(content);
  const [slides, setSlides] = useState(
    db.heroSlides?.length
      ? db.heroSlides
      : homeSlides.map((slide, index) => ({ ...slide, id: `slide-${index + 1}` })),
  );
  const [saved, setSaved] = useState(false);
  const policies = draft.policies || defaults.policies;
  const [savingSlides, setSavingSlides] = useState(false);

  const updatePolicy = (index, key, value) =>
    update(
      'policies',
      policies.map((policy, i) => (i === index ? { ...policy, [key]: value } : policy)),
    );
  const addPolicy = () =>
    update('policies', [
      ...policies,
      { title: 'New store policy', detail: 'Add the full policy details here.' },
    ]);
  const removePolicy = index =>
    update(
      'policies',
      policies.filter((_, i) => i !== index),
    );
  const update = (key, value) => setDraft(current => ({ ...current, [key]: value }));
  const updateSlide = (id, key, value) =>
    setSlides(current =>
      current.map(slide => (slide.id === id ? { ...slide, [key]: value } : slide)),
    );
  const addSlide = () =>
    setSlides(current => [
      ...current,
      {
        id: `slide-${Date.now()}`,
        image: '',
        label: 'NEW COLLECTION',
        number: `0${current.length + 1}`,
        alt: 'Gul Muhammad footwear collection',
      },
    ]);
  const removeSlide = id => setSlides(current => current.filter(slide => slide.id !== id));
  async function save(event) {
    event.preventDefault();
    const result = await saveSiteContent(draft);
    if (result.ok) {
      const slideResult = await saveHeroSlides(slides.filter(slide => slide.image.trim()));
      if (slideResult.ok) {
        setSaved(true);
        notify('Website content saved.', 'success');
        window.setTimeout(() => setSaved(false), 2600);
      }
    } else {
      notify(result.message || 'Failed to save content.', 'error');
    }
  }
  return (
    <div className="admin-content">
      <div className="admin-page-title">
        <div>
          <span className="eyebrow">STOREFRONT STUDIO</span>
          <h1>Website Content</h1>
          <p>Update your homepage story, About page and hero photography without touching code.</p>
        </div>
      </div>
      <form className="admin-form" onSubmit={save}>
        <h2>Homepage hero</h2>
        <div className="admin-form-grid">
          <label>
            Hero eyebrow
            <input
              value={draft.heroEyebrow}
              onChange={e => update('heroEyebrow', e.target.value)}
            />
          </label>
          <label className="span-2">
            Hero headline
            <textarea
              rows="2"
              value={draft.heroTitle}
              onChange={e => update('heroTitle', e.target.value)}
            />
            <small className="field-help">Use a new line to control the headline layout.</small>
          </label>
          <label className="span-2">
            Hero description
            <textarea
              rows="3"
              value={draft.heroDescription}
              onChange={e => update('heroDescription', e.target.value)}
            />
          </label>
        </div>
        <h2 className="content-subheading">About the shoemakers</h2>
        <div className="admin-form-grid">
          <label className="span-2">
            About page headline
            <input value={draft.aboutTitle} onChange={e => update('aboutTitle', e.target.value)} />
          </label>
          <label className="span-2">
            About page introduction
            <textarea
              rows="4"
              value={draft.aboutDescription}
              onChange={e => update('aboutDescription', e.target.value)}
            />
          </label>
          <label className="span-2">
            Our full brand story
            <textarea
              rows="5"
              value={draft.aboutStory || ''}
              onChange={e => update('aboutStory', e.target.value)}
            />
          </label>
        </div>
        <h2 className="content-subheading">Store details & customer information</h2>
        <div className="admin-form-grid">
          <label className="span-2">
            Announcement bar message
            <input
              value={draft.announcement || ''}
              onChange={e => update('announcement', e.target.value)}
            />
          </label>
          <label>
            Customer support phone
            <input
              value={draft.contactPhone || ''}
              onChange={e => update('contactPhone', e.target.value)}
            />
          </label>
          <label>
            Support email
            <input
              type="email"
              value={draft.contactEmail || ''}
              onChange={e => update('contactEmail', e.target.value)}
            />
          </label>
        </div>
        <div className="admin-form-actions">
          <button className="btn btn-dark" type="submit" disabled={savingSlides}>
            {savingSlides && <Loader2 size={16} className="spin" />}
            {savingSlides ? 'Saving…' : 'Save Website Copy ↗'}
          </button>
          {saved && <span className="save-confirmation">Changes saved to the storefront.</span>}
        </div>
      </form>
      <section className="admin-panel policy-editor-admin">
        <div className="panel-heading">
          <div>
            <h2>Store policies</h2>
            <p>Add and manage as many detailed customer policies as your store needs.</p>
          </div>
          <button type="button" className="btn btn-light" onClick={addPolicy}>
            <Plus size={15} /> Add policy
          </button>
        </div>
        <div className="policy-admin-list">
          {policies.map((policy, index) => (
            <article className="policy-admin-item" key={index}>
              <div className="policy-admin-top">
                <span className="eyebrow">POLICY 0{index + 1}</span>
                <button
                  type="button"
                  className="table-action danger"
                  onClick={() => removePolicy(index)}
                  aria-label={`Remove policy ${index + 1}`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <label>
                Policy title
                <input
                  value={policy.title}
                  onChange={e => updatePolicy(index, 'title', e.target.value)}
                  maxLength={70}
                />
              </label>
              <label>
                Policy details
                <textarea
                  rows="4"
                  value={policy.detail}
                  onChange={e => updatePolicy(index, 'detail', e.target.value)}
                />
              </label>
            </article>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-dark"
          onClick={() => {
            saveSiteContent({ ...draft, policies }).then(result => {
              if (result.ok) {
                setSaved(true);
                notify('Policy changes saved.', 'success');
                window.setTimeout(() => setSaved(false), 2600);
              }
            });
          }}
        >
          Save store policies ↗
        </button>
        {saved && <span className="save-confirmation">Policy changes saved.</span>}
      </section>
      <section className="admin-panel slide-manager">
        <div className="panel-heading">
          <div>
            <h2>Hero image carousel</h2>
            <p>Paste direct image URLs. Keep images landscape for the best result.</p>
          </div>
          <button type="button" className="btn btn-light" onClick={addSlide}>
            <Plus size={15} /> Add slide
          </button>
        </div>
        {slides.map((slide, index) => (
          <article className="slide-editor" key={slide.id || index}>
            <div className="slide-preview">
              {slide.image ? (
                <img src={slide.image} alt="Slide preview" />
              ) : (
                <span>IMAGE PREVIEW</span>
              )}
            </div>
            <div className="slide-fields">
              <label>
                Image URL
                <input
                  type="url"
                  value={slide.image || ''}
                  onChange={e => updateSlide(slide.id, 'image', e.target.value)}
                  placeholder="https://..."
                />
              </label>
              <label>
                Slide label
                <input
                  value={slide.label || ''}
                  onChange={e => updateSlide(slide.id, 'label', e.target.value)}
                />
              </label>
              <label>
                Accessibility description
                <input
                  value={slide.alt || ''}
                  onChange={e => updateSlide(slide.id, 'alt', e.target.value)}
                />
              </label>
            </div>
            <button
              type="button"
              className="table-action danger"
              onClick={() => removeSlide(slide.id)}
              aria-label={`Remove slide ${index + 1}`}
            >
              <Trash2 size={16} />
            </button>
          </article>
        ))}
        <p className="form-hint">
          Save Website Copy to publish both text and slide changes. Empty image URLs are ignored.
        </p>
        <button
          type="button"
          className="btn btn-dark"
          onClick={() => {
            saveSiteContent(draft).then(async result => {
              if (result.ok) {
                await saveHeroSlides(slides.filter(slide => slide.image?.trim()));
                setSaved(true);
                notify('All storefront content saved.', 'success');
                window.setTimeout(() => setSaved(false), 2600);
              }
            });
          }}
          disabled={savingSlides}
        >
          {savingSlides && <Loader2 size={16} className="spin" />}
          {savingSlides ? 'Saving…' : 'Save all storefront content ↗'}
        </button>
      </section>
    </div>
  );
}