export const departments = ['Men', 'Women', 'Kids'];
// These are the four top-level shopping edits shown in the department mega menus.
export const subcategories = {
  Men: ['Formal', 'Casual', 'Sportswear', 'Occasion', 'Other'],
  Women: ['Formal', 'Casual', 'Sportswear', 'Occasion', 'Other'],
  Kids: ['Formal', 'Casual', 'Sportswear', 'Occasion', 'Other'],
};
export function getSubcategories(department) {
  return subcategories[department] || subcategories.Men;
}
export function inferSubcategory(product) {
  if (product.subCategory) return product.subCategory;
  const value = `${product.category || ''} ${product.name || ''}`.toLowerCase();
  if (/occasion|ceremony|wedding|party|evening/.test(value)) return 'Occasion';
  if (/sport|trainer|running|sneaker|performance/.test(value)) return 'Sportswear';
  if (/clog|mule|espadrille|mixed|everyday/.test(value)) return 'Other';
  if (/school|uniform|oxford|derby|monk|brogue|mary jane|pump|heel|slingback|formal/.test(value))
    return 'Formal';
  return 'Casual';
}
