// This week's menu. The menu section and the order-ahead form both read it, so a price
// changed here changes everywhere. Each inner list is one column on the page.
export const MENU = [
  [
    {
      title: 'Coffee',
      items: [
        { id: 'barako', name: 'Barako pour-over', price: 160, desc: 'Strong and smoky Batangas liberica, brewed by hand.' },
        { id: 'sagada', name: 'Sagada single origin', price: 180, desc: 'Bright arabica from Sagada, citrus and brown sugar.' },
        { id: 'latte', name: 'Muscovado latte', price: 185, desc: 'Espresso, steamed milk, Negros muscovado.' },
        { id: 'spanish', name: 'Spanish latte', price: 175, desc: 'With condensed milk, hot or iced.' },
      ],
    },
  ],
  [
    {
      title: 'Not coffee',
      items: [
        { id: 'tsokolate', name: 'Tablea tsokolate', price: 150, desc: 'Thick Batangas tablea, whisked to order.' },
        { id: 'salabat', name: 'Salabat', price: 110, desc: 'Ginger tea with calamansi and honey.' },
      ],
    },
    {
      title: 'From the oven',
      items: [
        { id: 'ensaymada', name: 'Ube ensaymada', price: 95, desc: 'Soft brioche, ube halaya, salted cheese.' },
        { id: 'pandesal', name: 'Pandesal, three pieces', price: 60, desc: 'Baked at six, with kesong puti.' },
      ],
    },
  ],
]

// Every item in menu order, for the order form.
export const MENU_ITEMS = MENU.flat().flatMap((group) => group.items)
