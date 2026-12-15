import { APP_IMAGE_KEYS } from '../components/PhotoVisual';

export type JsonSchema = {
  type: 'object';
  properties: Record<string, unknown>;
  required?: string[];
  additionalProperties?: boolean;
};

export type ToolDefinition = {
  type: 'function';
  function: {
    name: string;
    description: string;
    parameters: JsonSchema;
  };
};

const imageDescription = `One of the bundled app photo keys: ${APP_IMAGE_KEYS.join(', ')}.`;
const imageParam = {
  type: 'string',
  enum: [...APP_IMAGE_KEYS],
  description: imageDescription,
} as const;

const dateParam = (description: string) => ({
  type: 'string',
  description: `${description} Format: YYYY-MM-DD.`,
});

export const TOOL_DEFINITIONS: ToolDefinition[] = [
  {
    type: 'function',
    function: {
      name: 'navigate',
      description:
        'Navigate the Whering app: switch to a main tab or open an app screen/overlay (wishlist, stats, calendar, outfit canvas, lookbook, add articles, AI stylist, event form). Use to show the user the relevant screen.',
      parameters: {
        type: 'object',
        properties: {
          destination: {
            type: 'string',
            enum: [
              'community',
              'agenda',
              'style',
              'wardrobe',
              'wishlist',
              'stats',
              'calendar',
              'toile',
              'lookbook',
              'add_articles',
              'ai',
              'event',
            ],
            description: 'Tab key or screen/overlay key to open.',
          },
          styleTab: {
            type: 'string',
            enum: ['dress', 'canvas', 'ai'],
            description: 'When destination is style, choose the Style sub-tab.',
          },
          calendarDay: {
            type: 'integer',
            description: 'When destination is calendar, optionally open the day sheet for this day of December 2026.',
          },
        },
        required: ['destination'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_wardrobe_items',
      description:
        'List and search the user wardrobe items. Call this before composing outfits so you use real item ids.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Optional case-insensitive search on item name or category.' },
          category: {
            type: 'string',
            description: 'Optional category filter, e.g. Hauts, Bas, Robes, Chaussures, Sacs, Accessoires.',
          },
          favorites_only: { type: 'boolean', description: 'Only return favorite items.' },
          hidden_only: { type: 'boolean', description: 'Only return hidden items.' },
        },
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_wardrobe_item',
      description: 'Get one wardrobe item by its exact item id.',
      parameters: {
        type: 'object',
        properties: { item_id: { type: 'string' } },
        required: ['item_id'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'add_wardrobe_item',
      description: 'Add a new clothing item to the user wardrobe.',
      parameters: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          category: {
            type: 'string',
            description: 'Category such as Hauts, Bas, Robes, Chaussures, Sacs or Accessoires.',
          },
          image: imageParam,
          favorite: { type: 'boolean' },
          hidden: { type: 'boolean' },
        },
        required: ['name', 'category'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'update_wardrobe_item',
      description: 'Update fields of an existing wardrobe item (rename, change category/image, set favorite or hidden).',
      parameters: {
        type: 'object',
        properties: {
          item_id: { type: 'string' },
          name: { type: 'string' },
          category: { type: 'string' },
          image: imageParam,
          favorite: { type: 'boolean' },
          hidden: { type: 'boolean' },
        },
        required: ['item_id'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'delete_wardrobe_item',
      description: 'Delete a wardrobe item. It is also removed from any outfit that contains it.',
      parameters: {
        type: 'object',
        properties: { item_id: { type: 'string' } },
        required: ['item_id'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_outfits',
      description: 'List all saved outfits with their item ids, item names and scheduled dates.',
      parameters: { type: 'object', properties: {}, additionalProperties: false },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_outfit',
      description: 'Get one saved outfit with its items and planning dates.',
      parameters: {
        type: 'object',
        properties: { outfit_id: { type: 'string' } },
        required: ['outfit_id'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_outfit',
      description: 'Create and save a new outfit from existing wardrobe item ids.',
      parameters: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Optional outfit name.' },
          item_ids: {
            type: 'array',
            items: { type: 'string' },
            description: 'Wardrobe item ids that compose the outfit.',
          },
          cover: {
            ...imageParam,
            description: `Optional cover photo for outfit cards. ${imageDescription}`,
          },
        },
        required: ['item_ids'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'update_outfit',
      description: 'Update a saved outfit name, items or cover.',
      parameters: {
        type: 'object',
        properties: {
          outfit_id: { type: 'string' },
          name: { type: 'string' },
          item_ids: { type: 'array', items: { type: 'string' } },
          cover: imageParam,
        },
        required: ['outfit_id'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'delete_outfit',
      description: 'Delete a saved outfit and unplan it from any calendar date.',
      parameters: {
        type: 'object',
        properties: { outfit_id: { type: 'string' } },
        required: ['outfit_id'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'suggest_random_outfit',
      description: 'Build a random outfit suggestion from the user wardrobe without saving it.',
      parameters: { type: 'object', properties: {}, additionalProperties: false },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_calendar',
      description:
        'Read the outfit planning calendar: scheduled outfits, calendar events and selfies. Optionally filter by month YYYY-MM.',
      parameters: {
        type: 'object',
        properties: {
          month: { type: 'string', description: 'Optional month filter in YYYY-MM format.' },
        },
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_day',
      description: 'Get everything planned on a calendar day: outfit plan, events and selfie.',
      parameters: {
        type: 'object',
        properties: { date: dateParam('Day to inspect.') },
        required: ['date'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'plan_outfit',
      description: 'Schedule a saved outfit on a calendar date (replaces any plan already on that date).',
      parameters: {
        type: 'object',
        properties: {
          date: dateParam('Date to plan the outfit on.'),
          outfit_id: { type: 'string' },
          occasion: {
            type: 'string',
            description: 'Optional occasion, e.g. Décontracté, Travail, Rendez-vous, Soirée.',
          },
        },
        required: ['date', 'outfit_id'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'unplan_outfit',
      description: 'Remove the outfit plan from a calendar date.',
      parameters: {
        type: 'object',
        properties: { date: dateParam('Date to clear.') },
        required: ['date'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'add_calendar_event',
      description: 'Add an event to the user calendar.',
      parameters: {
        type: 'object',
        properties: {
          date: dateParam('Event date.'),
          title: { type: 'string' },
          time: { type: 'string', description: 'Optional time, e.g. 20:00.' },
          note: { type: 'string' },
        },
        required: ['date', 'title'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'delete_calendar_event',
      description: 'Delete a calendar event by id.',
      parameters: {
        type: 'object',
        properties: { event_id: { type: 'string' } },
        required: ['event_id'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'add_day_selfie',
      description: 'Attach an outfit selfie photo to a calendar date.',
      parameters: {
        type: 'object',
        properties: {
          date: dateParam('Selfie date.'),
          image: { ...imageParam, description: `Optional selfie photo key. ${imageDescription}` },
        },
        required: ['date'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_wishlist',
      description: 'List the saved wishlist items.',
      parameters: { type: 'object', properties: {}, additionalProperties: false },
    },
  },
  {
    type: 'function',
    function: {
      name: 'add_wishlist_item',
      description: 'Add an item to the user wishlist.',
      parameters: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          url: { type: 'string' },
          price: { type: 'string', description: 'Optional display price, e.g. €120.' },
          image: { ...imageParam, description: `Optional photo key. ${imageDescription}` },
        },
        required: ['name'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'remove_wishlist_item',
      description: 'Remove an item from the wishlist by id.',
      parameters: {
        type: 'object',
        properties: { wishlist_item_id: { type: 'string' } },
        required: ['wishlist_item_id'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'search_thoughts',
      description: 'Search Whering editorial articles (Thoughts) by keyword.',
      parameters: {
        type: 'object',
        properties: { query: { type: 'string', description: 'Optional search keyword.' } },
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'read_thought',
      description: 'Read the full content of a Whering Thoughts article.',
      parameters: {
        type: 'object',
        properties: { thought_id: { type: 'string' } },
        required: ['thought_id'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_community_posts',
      description: 'List community feed posts and their engagement state, optionally filtered by feed tab.',
      parameters: {
        type: 'object',
        properties: {
          filter: {
            type: 'string',
            enum: [
              'For You',
              'Outfit Selfies',
              'Style Submissions: All',
              'Outfits',
              'Moodboard Images',
              'Items: All',
            ],
          },
        },
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'set_community_filter',
      description: 'Switch the Community tab to a feed filter (and open the Community tab).',
      parameters: {
        type: 'object',
        properties: {
          filter: {
            type: 'string',
            enum: [
              'For You',
              'Outfit Selfies',
              'Style Submissions: All',
              'Outfits',
              'Moodboard Images',
              'Items: All',
            ],
          },
        },
        required: ['filter'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'toggle_like',
      description: 'Like or unlike a community post.',
      parameters: {
        type: 'object',
        properties: { post_id: { type: 'string' } },
        required: ['post_id'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'toggle_follow',
      description: 'Follow or unfollow a community account.',
      parameters: {
        type: 'object',
        properties: {
          account_id: { type: 'string', description: 'Account id, e.g. liam, sub-srchinito, selfie-mia.' },
        },
        required: ['account_id'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'add_community_item_to_wardrobe',
      description: 'Import the community item post (fox-tee) into the user wardrobe.',
      parameters: {
        type: 'object',
        properties: {
          community_item_id: {
            type: 'string',
            enum: ['fox-tee'],
            description: 'Community item id. Defaults to fox-tee.',
          },
        },
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_wardrobe_stats',
      description: 'Get wardrobe statistics: item count, favorite/hidden counts, outfits, planned days, events, selfies and wishlist count.',
      parameters: { type: 'object', properties: {}, additionalProperties: false },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_credits',
      description: 'Get the AI Stylist credit balance and whether the feature is unlocked.',
      parameters: { type: 'object', properties: {}, additionalProperties: false },
    },
  },
];

export const TOOL_NAMES = new Set(TOOL_DEFINITIONS.map((tool) => tool.function.name));
