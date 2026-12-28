export default {
    emits: ['click'],
    template: `
        <button class="btn" @click="$emit('click', $event)">
            <span class="type-label-lg">
                <slot></slot>
            </span>
        </button>
    `,
};
