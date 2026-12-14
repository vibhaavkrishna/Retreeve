export interface CCodeSection {
  id: 'part-a' | 'part-b' | 'part-c' | 'part-d';
  label: string;
  title: string;
  summary: string;
  snippet: string;
}

export const C_CODE_SECTIONS: CCodeSection[] = [
  {
    id: 'part-a',
    label: 'Part (a)',
    title: 'WordNode Definition, insertWord() & isValidWord()',
    summary:
      'Defines the binary search tree node with fixed character buffers for word and meaning, plus lexicographical insertion and iterative spell-check validation using strcmp().',
    snippet: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_WORD_CHARS 64
#define MAX_MEANING_CHARS 256

typedef struct WordNode {
    char word[MAX_WORD_CHARS];
    char meaning[MAX_MEANING_CHARS];
    struct WordNode *left;
    struct WordNode *right;
} WordNode;

typedef struct DictRecord {
    char word[MAX_WORD_CHARS];
    char meaning[MAX_MEANING_CHARS];
} DictRecord;

static void copyTextSafely(char *dest, const char *src, size_t capacity) {
    if (capacity == 0) return;
    size_t idx = 0;
    while (idx + 1 < capacity && src[idx] != '\\0') {
        dest[idx] = src[idx];
        idx++;
    }
    dest[idx] = '\\0';
}

static WordNode *allocateWordNode(const char *word, const char *meaning) {
    WordNode *fresh = (WordNode *)malloc(sizeof(WordNode));
    if (fresh == NULL) {
        return NULL;
    }
    copyTextSafely(fresh->word, word, MAX_WORD_CHARS);
    copyTextSafely(fresh->meaning, meaning, MAX_MEANING_CHARS);
    fresh->left = NULL;
    fresh->right = NULL;
    return fresh;
}

/* Part (a): Insert a word + definition ordered alphabetically by strcmp(). */
WordNode *insertWord(WordNode *root, const char *word, const char *meaning) {
    if (root == NULL) {
        return allocateWordNode(word, meaning);
    }

    int relation = strcmp(word, root->word);
    if (relation < 0) {
        root->left = insertWord(root->left, word, meaning);
    } else if (relation > 0) {
        root->right = insertWord(root->right, word, meaning);
    } else {
        /* Existing entry: refresh its meaning without adding a duplicate node. */
        copyTextSafely(root->meaning, meaning, MAX_MEANING_CHARS);
    }
    return root;
}

/* Part (a): Return 1 if word exists in the BST dictionary, 0 otherwise. */
int isValidWord(const WordNode *root, const char *word) {
    const WordNode *probe = root;
    while (probe != NULL) {
        int relation = strcmp(word, probe->word);
        if (relation == 0) {
            return 1;
        }
        probe = (relation < 0) ? probe->left : probe->right;
    }
    return 0;
}`,
  },
  {
    id: 'part-b',
    label: 'Part (b)',
    title: 'saveDictionary() Preorder Dump & rebuildDictionary()',
    summary:
      'Serializes the BST into a contiguous array in preorder (Root -> Left -> Right), then reconstructs the exact original tree in O(n) time using bounded string intervals.',
    snippet: `static void writePreorderSlot(
    const WordNode *node,
    DictRecord *buffer,
    size_t capacity,
    size_t *writtenCount
) {
    if (node == NULL || *writtenCount >= capacity) {
        return;
    }

    copyTextSafely(buffer[*writtenCount].word, node->word, MAX_WORD_CHARS);
    copyTextSafely(buffer[*writtenCount].meaning, node->meaning, MAX_MEANING_CHARS);
    (*writtenCount)++;

    writePreorderSlot(node->left, buffer, capacity, writtenCount);
    writePreorderSlot(node->right, buffer, capacity, writtenCount);
}

/* Part (b): Export every node in preorder sequence; returns number of entries saved. */
size_t saveDictionary(const WordNode *root, DictRecord *outArray, size_t maxEntries) {
    size_t count = 0;
    writePreorderSlot(root, outArray, maxEntries, &count);
    return count;
}

static WordNode *reconstructWithinBounds(
    const DictRecord *records,
    size_t totalCount,
    size_t *cursor,
    const char *lowerLimit,
    const char *upperLimit
) {
    if (*cursor >= totalCount) {
        return NULL;
    }

    const char *candidate = records[*cursor].word;
    if (lowerLimit != NULL && strcmp(candidate, lowerLimit) <= 0) {
        return NULL;
    }
    if (upperLimit != NULL && strcmp(candidate, upperLimit) >= 0) {
        return NULL;
    }

    WordNode *node = allocateWordNode(candidate, records[*cursor].meaning);
    (*cursor)++;
    if (node == NULL) {
        return NULL;
    }

    node->left = reconstructWithinBounds(
        records, totalCount, cursor, lowerLimit, node->word
    );
    node->right = reconstructWithinBounds(
        records, totalCount, cursor, node->word, upperLimit
    );
    return node;
}

/* Part (b): Rebuild an identical BST from a preorder array in linear O(n) time. */
WordNode *rebuildDictionary(const DictRecord *preorderArray, size_t entryCount) {
    size_t cursor = 0;
    return reconstructWithinBounds(preorderArray, entryCount, &cursor, NULL, NULL);
}`,
  },
  {
    id: 'part-c',
    label: 'Part (c)',
    title: 'Pruned Prefix Search Display',
    summary:
      'Prints matching words in sorted order while cutting off left subtrees when node->word <= prefix and cutting off right subtrees when strncmp(node->word, prefix, len) > 0.',
    snippet: `static void scanPrefixPruned(
    const WordNode *node,
    const char *prefix,
    size_t prefixLen,
    size_t *matchCount
) {
    if (node == NULL) {
        return;
    }

    /*
     * Left pruning: every word in node->left is strictly less than node->word.
     * If node->word <= prefix, no left-subtree word can start with prefix.
     */
    if (prefixLen == 0 || strcmp(node->word, prefix) > 0) {
        scanPrefixPruned(node->left, prefix, prefixLen, matchCount);
    }

    int prefixRelation = (prefixLen == 0)
        ? 0
        : strncmp(node->word, prefix, prefixLen);

    if (prefixRelation == 0) {
        printf("  %-14s : %s\\n", node->word, node->meaning);
        (*matchCount)++;
    }

    /*
     * Right pruning: every word in node->right is strictly greater than node->word.
     * If the leading prefixLen chars of node->word already exceed prefix,
     * no word in the right subtree can begin with prefix.
     */
    if (prefixLen == 0 || prefixRelation <= 0) {
        scanPrefixPruned(node->right, prefix, prefixLen, matchCount);
    }
}

/* Part (c): Display all words matching prefix without scanning disqualified subtrees. */
void displayWordsWithPrefix(const WordNode *root, const char *prefix) {
    size_t prefixLen = strlen(prefix);
    size_t matches = 0;
    printf("Words starting with \\"%s\\":\\n", prefix);
    scanPrefixPruned(root, prefix, prefixLen, &matches);
    if (matches == 0) {
        printf("  (no matching entries)\\n");
    }
}`,
  },
  {
    id: 'part-d',
    label: 'Part (d)',
    title: 'Assignment Dataset Driver & Search Trace',
    summary:
      'Builds the BST from mango, apple, orange, banana, peach, cherry, zebra, traces searches for "cherry" and "grape", verifies preorder round-trip, and frees memory.',
    snippet: `static void traceWordLookup(const WordNode *root, const char *target) {
    const WordNode *curr = root;
    printf("Trace for \\"%s\\": ", target);
    while (curr != NULL) {
        printf("%s", curr->word);
        int cmp = strcmp(target, curr->word);
        if (cmp == 0) {
            printf(" -> [FOUND]\\n");
            return;
        }
        printf(" -> ");
        curr = (cmp < 0) ? curr->left : curr->right;
    }
    printf("NULL -> [NOT FOUND]\\n");
}

static void releaseDictionary(WordNode *root) {
    if (root == NULL) return;
    releaseDictionary(root->left);
    releaseDictionary(root->right);
    free(root);
}

int main(void) {
    const char *seedWords[] = {
        "mango", "apple", "orange", "banana", "peach", "cherry", "zebra"
    };
    const char *seedMeanings[] = {
        "Tropical stone fruit with sweet golden flesh.",
        "Crisp orchard pome fruit from Malus trees.",
        "Citrus fruit prized for juice and fragrant rind.",
        "Elongated curved berry with soft starchy pulp.",
        "Velvety-skinned fruit with tender amber flesh.",
        "Small glossy drupe growing on slender stems.",
        "African equid known for monochrome striped coat."
    };

    WordNode *dictionary = NULL;
    for (size_t i = 0; i < 7; i++) {
        dictionary = insertWord(dictionary, seedWords[i], seedMeanings[i]);
    }

    traceWordLookup(dictionary, "cherry");
    traceWordLookup(dictionary, "grape");

    DictRecord saved[16];
    size_t savedLen = saveDictionary(dictionary, saved, 16);
    WordNode *restored = rebuildDictionary(saved, savedLen);

    printf("isValidWord(\\"cherry\\") = %d\\n", isValidWord(restored, "cherry"));
    printf("isValidWord(\\"grape\\")  = %d\\n", isValidWord(restored, "grape"));

    displayWordsWithPrefix(restored, "pe");

    releaseDictionary(dictionary);
    releaseDictionary(restored);
    return 0;
}`,
  },
];

export const FULL_C_PROGRAM: string = C_CODE_SECTIONS.map((s) => s.snippet).join('\n\n');
