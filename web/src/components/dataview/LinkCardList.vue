<script setup lang="ts">
import type { I18NString } from "generated/common";
import { chunk } from "remeda";
import { computed, ref, watch } from "vue";
import Icon from "@/components/Icon.vue";
import { formatI18NString } from "@/utils/rdf";
import { compareStringWithRoman } from "@/utils/string";
import { expandURI, isExternalURL } from "@/utils/url";

type TagWithIcon = {
  label: string;
  icon: string;
};

interface LinkCardListItem {
  name?: string | I18NString;
  uri: string;
  tags?: (string | TagWithIcon)[];
}

interface Props {
  items: LinkCardListItem[];
  fallbackName?: I18NString;
  sortByName?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  sortByName: true,
});

const PAGE_SIZE = 10;
const MAX_BUTTONS = 7;

const currentPage = ref(0);

const sortedItems = computed(() => {
  if (!props.items || props.items.length === 0) return [];
  if (!props.sortByName) return props.items;

  return [...props.items].sort((a, b) => {
    const nameA =
      formatI18NString(
        typeof a.name === "string" ? { ja: a.name } : a.name,
        "ja",
        props.fallbackName,
      ) ?? "";

    const nameB =
      formatI18NString(
        typeof b.name === "string" ? { ja: b.name } : b.name,
        "ja",
        props.fallbackName,
      ) ?? "";

    return compareStringWithRoman(nameA, nameB);
  });
});

const pagedItems = computed(() => chunk(sortedItems.value, PAGE_SIZE));
const totalPages = computed(() => pagedItems.value.length);

watch(sortedItems, () => {
  currentPage.value = 0;
});

const displayedPages = computed(() => {
  if (totalPages.value <= MAX_BUTTONS) {
    return Array.from({ length: totalPages.value }, (_, i) => i);
  }

  const boundary = 2;

  if (currentPage.value <= boundary) {
    return [0, 1, 2, 3, 4, "...", totalPages.value - 1];
  }

  if (currentPage.value >= totalPages.value - boundary - 1) {
    return [
      0,
      "...",
      totalPages.value - 5,
      totalPages.value - 4,
      totalPages.value - 3,
      totalPages.value - 2,
      totalPages.value - 1,
    ];
  }
  return [
    0,
    "...",
    currentPage.value - 1,
    currentPage.value,
    currentPage.value + 1,
    "...",
    totalPages.value - 1,
  ];
});
</script>

<template>
  <ul class="flex flex-col gap-1">
    <li v-for="item in pagedItems[currentPage] ?? []" :key="item.uri">
      <a
        class="flex flex-row items-center justify-between rounded-md px-3 py-2 hover:bg-base-200 transition-colors border border-base-300 hover:border-primary"
        :href="expandURI(item.uri)"
        :target="isExternalURL(item.uri) ? '_blank' : undefined"
        :rel="isExternalURL(item.uri) ? 'noopener noreferrer' : undefined"
      >
        <div class="flex flex-col gap-1">
          <p class="flex flex-row gap-2 items-baseline">
            <span class="font-bold">
              {{
                formatI18NString(
                  typeof item.name === "string" ? { ja: item.name } : item.name,
                  "ja",
                  props.fallbackName,
                )
              }}
            </span>
            <template
              v-for="tag in item.tags || []"
              :key="typeof tag === 'string' ? tag : tag.label"
            >
              <span
                v-if="typeof tag === 'string'"
                class="d-badge d-badge-primary d-badge-soft d-badge-sm"
              >
                {{ tag }}
              </span>
              <span
                v-else
                class="d-badge d-badge-primary d-badge-soft d-badge-sm flex flex-row gap-1 items-center"
              >
                <Icon :name="tag.icon" />
                {{ tag.label }}
              </span>
            </template>
          </p>
        </div>
        <Icon name="mdi:chevron-right" />
      </a>
    </li>
  </ul>

  <div v-if="totalPages > 1" class="flex flex-col items-center gap-2">
    <span class="text-sm">
      {{ props.items.length }}件中 {{ currentPage * PAGE_SIZE + 1 }} -
      {{ Math.min((currentPage + 1) * PAGE_SIZE, props.items.length) }}件
    </span>
    <div class="d-join">
      <button
        type="button"
        class="d-join-item d-btn d-btn-sm"
        :disabled="currentPage === 0"
        aria-label="前のページへ"
        @click="currentPage -= 1"
      >
        <Icon name="mdi:chevron-left" />
      </button>
      <template v-for="page in displayedPages" :key="page">
        <button
          v-if="typeof page === 'number'"
          type="button"
          class="d-join-item d-btn d-btn-sm"
          :class="page === currentPage ? 'd-btn-primary' : ''"
          @click="currentPage = page"
        >
          {{ page + 1 }}
        </button>
        <button
          v-else
          type="button"
          class="d-join-item d-btn d-btn-sm d-btn-disabled"
          disabled
        >
          ...
        </button>
      </template>
      <button
        type="button"
        class="d-join-item d-btn d-btn-sm"
        :disabled="currentPage === totalPages - 1"
        aria-label="次のページへ"
        @click="currentPage += 1"
      >
        <Icon name="mdi:chevron-right" />
      </button>
    </div>
  </div>
</template>
