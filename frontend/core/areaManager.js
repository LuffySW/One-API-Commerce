export default class AreaManager {
    constructor() {
        this.areas = new Map();
    }

    registerArea(areaName, components = []) {
        this.areas.set(areaName, components);
    }

    getArea(areaName) {
        return this.areas.get(areaName) || [];
    }

    addComponentToArea(areaName, component) {
        const area = this.areas.get(areaName) || [];
        area.push(component);
        this.areas.set(areaName, area);
    }

    removeComponentFromArea(areaName, componentId) {
        const area = this.areas.get(areaName) || [];
        const filtered = area.filter(c => c.id !== componentId);
        this.areas.set(areaName, filtered);
    }

    async renderArea(areaName, viewEngine, data = {}) {
        const components = this.getArea(areaName);
        const rendered = await Promise.all(
            components.map(component => 
                viewEngine.renderPartial(component.partial, { ...data, ...component.data })
            )
        );
        return rendered.join('\n');
    }
}