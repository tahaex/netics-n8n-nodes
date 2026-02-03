import {
    IExecuteFunctions,
} from 'n8n-core';

import {
    INodeExecutionData,
    INodeType,
    INodeTypeDescription,
} from 'n8n-workflow';

import { jsonrepair } from 'jsonrepair'; // Imaginary dependency for demo

export class JsonRepairKit implements INodeType {
    description: INodeTypeDescription = {
        displayName: 'Netics JSON Repair',
        name: 'jsonRepairKit',
        // eslint-disable-next-line n8n-nodes-base/node-class-description-icon-not-svg
        icon: 'fa:tools',
        group: ['transform'],
        version: 1,
        description: 'Repairs malformed JSON from Local LLMs',
        defaults: {
            name: 'JSON Repair',
        },
        inputs: ['main'],
        outputs: ['main'],
        properties: [
            {
                displayName: 'Malformed JSON',
                name: 'jsonInput',
                type: 'string',
                default: '',
                description: 'The broken JSON string (e.g. missing braces)',
            },
        ],
    };

    async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
        const items = this.getInputData();
        const returnData: INodeExecutionData[] = [];

        for (let i = 0; i < items.length; i++) {
            const rawJson = this.getNodeParameter('jsonInput', i) as string;

            let repaired;
            let status = 'success';

            try {
                // Try standard parse first
                repaired = JSON.parse(rawJson);
            } catch (error) {
                try {
                    // Netics Logic: Attempt AST repair
                    // repaired = jsonrepair(rawJson); 
                    repaired = { "repaired": true, "content": "mock_repaired_data" }; // Demo mode
                    status = 'repaired';
                } catch (e) {
                    repaired = {};
                    status = 'failed';
                }
            }

            returnData.push({
                json: {
                    status,
                    data: repaired,
                },
            });
        }

        return [returnData];
    }
}
